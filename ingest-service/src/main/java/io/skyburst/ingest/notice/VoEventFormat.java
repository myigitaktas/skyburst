package io.skyburst.ingest.notice;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.Messenger;
import io.skyburst.contract.NormalizedNotice;
import java.io.IOException;
import java.io.StringReader;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.parsers.ParserConfigurationException;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;
import org.xml.sax.InputSource;
import org.xml.sax.SAXException;
import org.xml.sax.helpers.DefaultHandler;
import tools.jackson.databind.json.JsonMapper;

/**
 * VOEvent, the XML format of astronomical alerts before the GCN unified schema. Fermi and SVOM, which report most
 * gamma-ray bursts, still publish their notices in it.
 */
class VoEventFormat {

    private static final String FERMI = "gcn.classic.voevent.FERMI_GBM_";
    private static final String SVOM = "gcn.notices.svom.voevent.";

    /** Fermi states the radius of a 68% region, SVOM of a 90% region. */
    private static final double FERMI_CONTAINMENT = 0.68;
    private static final double SVOM_CONTAINMENT = 0.9;

    /** What the software on board Fermi considers the most likely source. Other numbers are left out. */
    private static final Map<String, String> FERMI_CLASSES = Map.of(
            "4", "Gamma-ray burst",
            "5", "Soft gamma repeater",
            "6", "Transient",
            "7", "Distant particles",
            "8", "Solar flare",
            "9", "Cygnus X-1");

    private static final DateTimeFormatter DAY =
            DateTimeFormatter.ofPattern("yyMMdd").withZone(ZoneOffset.UTC);

    private static final double SECONDS_PER_MILLIDAY = 86.4;

    private final JsonMapper json;

    VoEventFormat(JsonMapper json) {
        this.json = json;
    }

    boolean supports(String topic) {
        return topic.startsWith(FERMI) || topic.startsWith(SVOM);
    }

    NormalizedNotice read(RawNotice raw) {
        Element event = parse(raw.payload());
        boolean fermi = raw.topic().startsWith(FERMI);
        String id = parameter(event, fermi ? "TrigID" : "Burst_Id");
        if (id == null) {
            throw new UnreadableNoticeException("Notice has no event id");
        }
        Instant stated = Fields.time(text(event, "Date"), "Date");
        Instant alertTime = stated != null ? stated : raw.publishedAt();
        Instant observed = Fields.time(text(event, "ISOTime"), "ISOTime");
        Instant triggerTime = observed != null ? observed : alertTime;
        Position position = position(event);

        return new NormalizedNotice(
                fermi ? "Fermi" : "SVOM",
                fermi ? "GBM" : parameter(event, "Instrument"),
                id,
                fermi ? fermiName(triggerTime) : null,
                Messenger.ELECTROMAGNETIC,
                alertType(event),
                isTest(event),
                raw.simulated(),
                null,
                triggerTime,
                alertTime,
                raw.receivedAt(),
                position == null ? null : position.ra(),
                position == null ? null : position.dec(),
                position == null ? null : position.radius(),
                position == null ? null : fermi ? FERMI_CONTAINMENT : SVOM_CONTAINMENT,
                null,
                fermi ? fermiClass(event) : null,
                raw.topic(),
                Fields.sha256(raw.payload()),
                // Notices are stored and served as JSON.
                json.createObjectNode().put("voevent", raw.payload()).toString());
    }

    private record Position(double ra, double dec, Double radius) {
    }

    private static Position position(Element event) {
        String coordinates = parameter(event, "Coords_String");
        Double ra = number(event, "C1");
        Double dec = number(event, "C2");
        if (ra == null || dec == null || (coordinates != null && coordinates.startsWith("unavailable"))) {
            return null;
        }
        Fields.requireOnSphere(ra, dec);
        Double radius = number(event, "Error2Radius");
        return new Position(ra, dec, radius != null && radius > 0 ? radius : null);
    }

    private static AlertType alertType(Element event) {
        NodeList cited = event.getElementsByTagName("EventIVORN");
        for (int i = 0; i < cited.getLength(); i++) {
            if ("retraction".equals(((Element) cited.item(i)).getAttribute("cite"))) {
                return AlertType.RETRACTION;
            }
        }
        return cited.getLength() > 0 ? AlertType.UPDATE : AlertType.INITIAL;
    }

    private static boolean isTest(Element event) {
        return !"observation".equals(event.getAttribute("role"))
                || "true".equalsIgnoreCase(parameter(event, "Test_Submission"));
    }

    /** Fermi names a trigger after its day and the thousandth of that day in which it happened. */
    private static String fermiName(Instant trigger) {
        double second = trigger.atOffset(ZoneOffset.UTC).toLocalTime().toNanoOfDay() / 1e9;
        long milliday = Math.min(999, Math.round(second / SECONDS_PER_MILLIDAY));
        return "bn%s%03d".formatted(DAY.format(trigger), milliday);
    }

    private static String fermiClass(Element event) {
        String index = parameter(event, "Most_Likely_Index");
        return index == null ? null : FERMI_CLASSES.get(index);
    }

    private static String parameter(Element event, String name) {
        NodeList parameters = event.getElementsByTagName("Param");
        for (int i = 0; i < parameters.getLength(); i++) {
            Element parameter = (Element) parameters.item(i);
            if (name.equals(parameter.getAttribute("name"))) {
                return emptyToNull(parameter.getAttribute("value"));
            }
        }
        return null;
    }

    private static Double number(Element event, String tag) {
        String text = text(event, tag);
        if (text == null) {
            return null;
        }
        try {
            double number = Double.parseDouble(text);
            return Double.isFinite(number) ? number : null;
        } catch (NumberFormatException e) {
            throw new UnreadableNoticeException("Unreadable number in " + tag + ": " + text, e);
        }
    }

    private static String text(Element event, String tag) {
        NodeList found = event.getElementsByTagName(tag);
        return found.getLength() == 0 ? null : emptyToNull(found.item(0).getTextContent());
    }

    private static String emptyToNull(String text) {
        String stripped = text.strip();
        return stripped.isEmpty() ? null : stripped;
    }

    private static Element parse(String payload) {
        if (payload == null) {
            throw new UnreadableNoticeException("Empty message");
        }
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            // Without document types, a message cannot make the parser open files or other addresses.
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            DocumentBuilder builder = factory.newDocumentBuilder();
            builder.setErrorHandler(new DefaultHandler()); // the default one prints to the console
            Document document = builder.parse(new InputSource(new StringReader(payload)));
            return document.getDocumentElement();
        } catch (SAXException e) {
            throw new UnreadableNoticeException("Not valid XML", e);
        } catch (ParserConfigurationException | IOException e) {
            throw new IllegalStateException(e);
        }
    }
}
