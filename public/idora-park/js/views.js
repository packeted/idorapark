// Where the photographers stood, solved by least squares from surveyed points that show in each picture.
// p: position, metres, y above the ground. r: pitch, yaw, roll. fov: vertical, of the whole photograph. ar: its width over its height. h: hour.
// day: the sun's declination, where it is not a summer picture. haze: how much of the sun is lost in thin cloud. ex: longer exposure. clear: a stretch of street to keep empty in front of the lens. room: nobody closer than this, metres.
// cyl: focal length over picture width, for the 1910 panorama, which a swing-lens camera took.
export const VIEWS = {
  midway:   { p: [-108.81, 6.91, -215.74], r: [-.0675, 1.1216, -.0011], fov: 38.62, ar: 1500 / 1221, h: 14.6 }, // the race-course station and, across Shattuck Avenue and beyond, the surveyed cottages at 58th Street, no. 5806 and the flats at 5818: 18 points within about ten pixels. He stood on the low roof beside the theatre
  pano:     { p: [-88.41, 13.76, -207.26], r: [-.0289, .0700, -.0186], cyl: 1046.9 / 1920, fov: 41.4, ar: 1920 / 792, h: 14.0 },
  entrance: { p: [-15.57, 1.94, -155.81], r: [0, -.3915, 0], sh: .1294, fov: 36.79, ar: 1500 / 1242, h: 14.4, haze: .8, ex: 1.35, room: 6.5 }, // a white sky and no shadows: thin cloud
  crowds:   { p: [-.23, 2.15, -251.06], r: [0, .830, 0], sh: .0314, fov: 35.27, ar: 1400 / 1312, h: 14.9, room: 8.6 }, // shadows: sun at azimuth 260, altitude 52
  house:    { p: [-265.53, 1.469, -548.38], r: [0, 1.3231, .0056], sh: .1243, fov: 17.53, ar: 1519 / 975, h: 12.55, day: -3, haze: .7, ex: 4.2, clear: [-286, -580, -261, -518] }, // light from the south, a little west: the side wall bright and the street front in shade
  band:     { p: [-66.30, 2.29, -303.25], r: [0, -0.4776, 0], sh: .125, fov: 46.84, ar: 1500 / 1256, h: 14.0 },
};
