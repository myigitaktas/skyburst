package io.skyburst.ingest.notice;

final class Sky {

    private Sky() {
    }

    static void requireValid(double ra, double dec) {
        if (!(ra >= 0 && ra <= 360 && dec >= -90 && dec <= 90)) {
            throw new UnreadableNoticeException("Position outside the sky: ra=" + ra + ", dec=" + dec);
        }
    }

    /** Great-circle distance in degrees. The haversine form stays accurate for small angles. */
    static double separation(double ra1, double dec1, double ra2, double dec2) {
        double sinDec = Math.sin(Math.toRadians(dec2 - dec1) / 2);
        double sinRa = Math.sin(Math.toRadians(ra2 - ra1) / 2);
        double h = sinDec * sinDec
                + Math.cos(Math.toRadians(dec1)) * Math.cos(Math.toRadians(dec2)) * sinRa * sinRa;
        return Math.toDegrees(2 * Math.asin(Math.min(1, Math.sqrt(h))));
    }
}
