package io.skyburst.contract;

/** Geometry on the celestial sphere. All angles are in degrees. */
public final class Sky {

    private Sky() {
    }

    /** Great-circle distance between two positions. The haversine form stays accurate for small angles. */
    public static double separation(double ra1, double dec1, double ra2, double dec2) {
        double sinDec = Math.sin(Math.toRadians(dec2 - dec1) / 2);
        double sinRa = Math.sin(Math.toRadians(ra2 - ra1) / 2);
        double h = sinDec * sinDec
                + Math.cos(Math.toRadians(dec1)) * Math.cos(Math.toRadians(dec2)) * sinRa * sinRa;
        return Math.toDegrees(2 * Math.asin(Math.min(1, Math.sqrt(h))));
    }
}
