// The surveyed ground plan: terrain, blocks, streets, buildings. Metres; +x east, +z south (true north is 8 degrees east of -z).
import { clamp, lerp, smooth, inPoly, polyArea, polyCenter, polyDist, segDist, squareIndex, vnoise, offsetEdges, walkLine } from './util.js';
export const RAISE = .15, WALK = 3.66;            // sidewalks stand 6 inches up and run 12 feet deep
export const NEAR = [-1400, -1120, 960, 880];     // the ground modelled in detail
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** The streets: name, width from lot line to lot line, middle line. They run midway between the surveyed block corners (idora-park/tools/sheets2/streets.mjs); where only one side is on the sheets, half a street's width off that side. rail: car tracks in the roadway; rr: a railroad shares the street. Two pieces of one name are one street with a jog in it. */
export const STREETS = {
  shattuck: { name: 'Shattuck Avenue', w: 22, rail: 1, p: [[-262.5, -1400], [-268, -1110], [-269, -1002], [-270.3, -920], [-271.2, -830], [-272, -745], [-273, -590], [-275, -450], [-276.6, -340], [-277.8, -230], [-278, -80], [-279.5, 8], [-281, 130], [-282.5, 225], [-283.6, 303], [-287, 470], [-290, 640], [-296, 900]] },
  telegraph: { name: 'Telegraph Avenue', w: 30.5, rail: 1, p: [[285, -1400], [219, -1110], [199, -1024], [165, -880], [146.5, -799], [127.5, -717], [109.5, -637], [90, -548], [72, -466], [52.8, -385], [42.4, -341], [6, -188], [-29.6, -37], [-50, 57], [-78, 180], [-105, 296], [-128.5, 402], [-171.7, 524.6], [-198, 601], [-232, 700], [-262, 790], [-284, 855]] },
  grove: { name: 'Grove Street', w: 24.4, rail: 1, p: [[-802, -1400], [-789, -1110], [-779.5, -938], [-773.5, -800], [-767.3, -692.7], [-762.8, -562.5], [-757.5, -444], [-753.6, -338], [-750.8, -270], [-748, -211.6], [-745.3, -146], [-740.4, -57], [-735.8, 28], [-731.4, 129], [-726.5, 215.5], [-721.7, 238.8], [-710, 258], [-693.9, 287.4], [-676, 319], [-667.3, 335.9], [-619.8, 420.8], [-570.6, 509.6], [-567.4, 543.4], [-577, 577.8], [-596, 646], [-640, 800], [-668, 900]] },
  s55: { name: '55th Street', w: 21, rail: 2, one: [-114, -84], p: [[-1322, 900], [-1303, 600], [-1291, 430], [-1284.8, 361], [-1281.6, 340], [-1280.3, 317], [-1279.6, 292.6], [-1279.6, 242], [-1279, 219], [-1277, 198], [-1272.3, 177.8], [-1265, 158.3], [-1254.5, 139], [-1241.5, 120], [-1226, 102.6], [-1208, 87], [-1188, 73], [-1164, 60.9], [-1136.6, 51], [-1107.8, 44.6], [-1079.6, 41.5], [-1052.7, 40.6], [-1000, 40.2], [-973, 39.1], [-932.6, 36.8], [-740.7, 29.9], [-548.9, 20.6], [-500.9, 20.5], [-293.2, 9.7], [-269.3, 10.9], [-245.6, 14.9], [-222.5, 21.3], [-105.6, 48.6], [-74.4, 55.7], [-33.6, 68.4], [9.9, 78.4], [32.1, 81.4], [53, 81.7], [74.2, 80], [95.9, 76.5], [115.9, 71.3], [134.2, 64.5], [149.6, 56.6], [163.5, 46.3], [177.3, 31.7], [195.3, 13.5], [220.5, -15.4], [276.3, -83.5], [353.1, -178.3], [409.6, -245.8], [460, -307], [525, -380], [610.4, -482.5], [718.3, -613.2], [734, -632.2], [807.8, -721.2], [897.5, -829.4], [960, -904.6]] },
  s58: { name: '58th Street', w: 18.3, p: [[-529.2, -333.9], [-409.3, -337.7], [-313.4, -342.8], [-297.5, -341.3], [-258.8, -331.6], [-242.8, -330.2], [-218.9, -332.6], [28.4, -351], [43.6, -355.4], [62.8, -380.9], [93.9, -385.9], [240.1, -392.3]] },
  s59: { name: '59th Street', w: 18.3, p: [[-524.6, -437.6], [-292.8, -448], [18.3, -470.6], [74.1, -465.5], [233.9, -472.4], [350, -476.2]] },
  s56: { name: '56th Street', w: 18.3, p: [[-1322, -52.5], [-1180, -55.5], [-1056, -59.5], [-765, -73], [-740, -61.4], [-496.7, -70.6], [-305, -80], [-273, -79], [-242.1, -71], [-54.7, -28.9], [-31.3, -31.5], [0.2, -26.2], [54.6, -13.2], [85.9, -6.7], [112.4, 11.3], [159.6, 49.6]] },
  s57: { name: '57th Street', w: 21, p: [[-524.4, -225.7], [-404.6, -230.8], [-278, -236.8]] },
  s54: { name: '54th Street', w: 18.3, p: [[-1240, 148.6], [-905, 136.5], [-312.7, 111.7], [-297.2, 115.4], [-265, 138.7], [-250.5, 145.8], [-210.3, 146.6], [-194.5, 149.6], [-87.4, 184]] },
  s60: { name: '60th Street', w: 18.3, p: [[-564.2, -590.1], [-436.3, -595.1], [-372.4, -597.7], [-260.6, -603.5], [18.7, -624.5], [306.4, -636], [330.1, -633.7], [372.3, -610.8], [483.8, -611.8], [511, -612.3], [546, -609.5], [705, -615]] },
  claremont: { name: 'Claremont Avenue', w: 22.3, p: [[-60, 285.7], [19.5, 211.3], [72.3, 162.3], [98.6, 132.2], [157.8, 67.2], [198.6, 17.9], [223.8, -12.8], [279.6, -80.9], [316.8, -127.5], [400, -228], [507.9, -359.1], [626, -499.5], [711, -602.5], [750.2, -649.5], [898, -827.5], [960, -901.5]] },
  adeline: { name: 'Adeline Street', w: 25, rr: 1, p: [[-700, -1135], [-766, -996], [-806, -905], [-835, -850], [-866, -800], [-900, -745], [-925, -690], [-951, -640], [-978.5, -572], [-1046.5, -414.4], [-1102.4, -279.8], [-1148.9, -172.3], [-1168, -129], [-1211.6, -29.3], [-1273.6, 108.4]] },
  stanford: { name: 'Stanford Avenue', w: 38, rr: 1, p: [[-928.2, -737.9], [-1020.5, -639.6], [-1069, -601.6], [-1119.6, -564.5], [-1179.8, -527.8], [-1255.6, -492.5], [-1338.5, -458.2]] },
  lowell: { name: 'Lowell Street', w: 12, rr: 1, p: [[-1352, -946], [-1346, -640], [-1343, -480], [-1338, -300], [-1332, -130], [-1328, 0], [-1326, 120], [-1332, 230]] },
  alcatraz: { name: 'Alcatraz Avenue', w: 18.3, p: [[-1346, -955.3], [-1160.2, -963.5], [-961, -975.6], [-818.1, -982.7], [-581.1, -996.5], [-290, -1010.1]] },
  alcatraz2: { name: 'Alcatraz Avenue', w: 18.3, p: [[-250, -1012.4], [-23.9, -1023.7], [402, -1042.1], [510, -1048.1], [534.4, -1048], [719.1, -1054.2]] },
  s63: { name: '63rd Street', w: 18.6, p: [[-1334.3, -856.8], [-1181.7, -863.6], [-979.9, -874.8], [-577.5, -894.6]] },
  s62: { name: '62nd Street', w: 17.7, p: [[-1334.2, -756.7], [-915, -776.2]] },
  s62b: { name: '62nd Street', w: 18.5, p: [[-850, -779.5], [-571.4, -792.8]] },
  s61: { name: '61st Street', w: 18.3, p: [[-1334, -657.2], [-1141.9, -665.6], [-1015, -669.9]] },
  s61b: { name: '61st Street', w: 18.7, p: [[-915, -673.9], [-567.2, -692.6]] },
  s60y: { name: '60th Street', w: 18.4, p: [[-1283.9, -556.3], [-1271.9, -558.3], [-1175, -562]] },
  s60a: { name: '60th Street', w: 18.5, p: [[-1069, -566.6], [-781.6, -578.7], [-567.2, -589.7]] },
  s59w: { name: '59th Street', w: 18.5, p: [[-1214.9, -481.1], [-1051.6, -467.4], [-1000, -467.5], [-556.9, -486]] },
  s58w: { name: '58th Street', w: 18.2, p: [[-1025, -381.9], [-556.9, -384.7]] },
  arlington: { name: 'Arlington Avenue', w: 15.4, p: [[-1330.8, -314.8], [-1318, -314.5], [-1292.9, -317.3], [-1269.7, -316], [-1249.8, -312.3], [-1117, -305.9], [-1105, -303.7], [-1063.1, -304.5], [-931.9, -302.9], [-765, -304.7]] },
  s57w: { name: '57th Street', w: 15.4, p: [[-1330, -235.6], [-1296.2, -239.6], [-1274.8, -238.4], [-1264.8, -234.9], [-1254.5, -232.5], [-1151.5, -227.2], [-1140, -225.2], [-1103.3, -222.2], [-1056.7, -223.5], [-951.7, -224.6], [-765, -228.3]] },
  aileen: { name: 'Aileen Street', w: 15.7, p: [[-1326, -145.9], [-1182, -146], [-1170, -145.5], [-1150.3, -140.5], [-1128.2, -138.7], [-1116.5, -140.4], [-1045.9, -143], [-776.7, -151.1], [-727.5, -145.5], [-513.3, -157.2], [-289.9, -168.1]] },
  s55b: { name: '55th Street', w: 15.2, p: [[-1320, 12.1], [-1257.5, 11], [-1244.9, 12.5]] },
  s54w: { name: '54th Street', w: 15.4, p: [[-1306.7, 88.9], [-1293.4, 88.5], [-1280, 89.8]] },
  s53: { name: '53rd Street', w: 18.5, p: [[-1270, 251.8], [-937.1, 238.4], [-901, 237.7], [-745, 231.5], [-709.2, 228.8], [-361.8, 214.3]] },
  s52: { name: '52nd Street', w: 18, p: [[-1275, 352.3], [-1073, 344.7], [-1061.2, 345.3], [-1025.9, 342.8], [-931.8, 340.1], [-766.8, 333.5], [-755, 334], [-730, 331], [-717.5, 331.4], [-692.5, 330.4], [-650.1, 327.2], [-495.6, 321.5], [-300, 312.2], [-132.1, 305.6], [-120.1, 302.5]] },
  s51: { name: '51st Street', w: 18.8, p: [[-765, 434.3], [-625, 428.9]] },
  s51b: { name: '51st Street', w: 18.7, p: [[-468, 420.8], [-300, 414.9], [-273.6, 393.6], [-263.4, 391.1], [-158.3, 387.8], [-135.5, 371.7]] },
  s51c: { name: '51st Street', w: 17.3, p: [[-110.1, 399.3], [-24.9, 429.8], [6.1, 437.6], [39.3, 440.2], [72.9, 454.4], [99.3, 463.2], [110.8, 468.6], [122.9, 472.7], [135.4, 475.5], [205.6, 499.2], [231.1, 505.3], [350.1, 542], [372.7, 545.7]] },
  s50d: { name: '50th Street', w: 15.6, p: [[357, 629], [424.6, 665.2], [436.5, 670]] },
  s51d: { name: '51st Street', w: 18.2, p: [[393.5, 563.5], [621.2, 710.1]] },
  s50b: { name: '50th Street', w: 15.4, p: [[-13, 500], [77.9, 531.2]] },
  s50c: { name: '50th Street', w: 15.6, p: [[211.8, 578.7], [332.4, 619.2]] },
  s46: { name: '46th Street', w: 18.9, p: [[-1088.6, 509.7], [-842.9, 588.2]] },
  s45: { name: '45th Street', w: 18.2, p: [[-1092.6, 591.9], [-866.5, 665.4]] },
  s50: { name: '50th Street', w: 18.4, p: [[-240.8, 452.8], [-218.4, 456.2], [-176, 470.6]] },
  s49: { name: '49th Street', w: 18.4, p: [[-275.7, 521.1], [-218.2, 540.7], [-153.3, 536.2], [-143.5, 537.2], [51.9, 606.4], [155.7, 640], [299.5, 689.6]] },
  s49b: { name: '49th Street', w: 18.3, p: [[450.3, 767.8], [544.2, 827.7]] },
  s47: { name: '47th Street', w: 18.7, p: [[-1078.3, 427.9], [-502.1, 614.6]] },
  california: { name: 'California Street', w: 17.9, p: [[-1172.6, -940], [-1158.1, -599.9]] },
  occidental: { name: 'Occidental Street', w: 18.2, p: [[-1225.8, -465], [-1234.8, -361.5]] },
  genoa: { name: 'Genoa Street', w: 18.6, p: [[-972.4, -958.8], [-962.1, -734.8]] },
  genoa2: { name: 'Genoa Street', w: 18.5, p: [[-953.7, -557.5], [-946.1, -368.5], [-927.7, 22.5], [-919.2, 252.6], [-911, 425.1]] },
  market: { name: 'Market Street', w: 22.8, p: [[-1130.4, -122.5], [-1121.9, 56.3], [-1112.4, 327.7]] },
  west: { name: 'West Street', w: 21, p: [[-727.9, 262.3], [-727.3, 274.5], [-729.1, 286], [-753.1, 355], [-801.9, 506.3]] },
  dover: { name: 'Dover Street', w: 18.9, p: [[-567.2, -923.6], [-555.9, -683.7], [-554.7, -671.8], [-552.9, -611.8], [-549.9, -576.1], [-545.9, -493.3], [-545.4, -446], [-542.6, -398.7], [-541.1, -386.9], [-541.6, -375.1], [-540.3, -351.4], [-540.7, -339.6], [-540.2, -327.6], [-538.6, -315.8], [-535.7, -244.8], [-536.3, -232.9], [-535.8, -221.1], [-519.5, 111.6], [-511.2, 300], [-491.6, 327.3], [-490.5, 338.7], [-488.1, 454], [-483.7, 550.1]] },
  dana: { name: 'Dana Street', w: 18.5, p: [[390.2, -1030], [394.6, -894.9]] },
  canning: { name: 'Canning Street', w: 18.5, p: [[232.4, -860], [240.9, -617], [249.3, -409.8]] },
  colby: { name: 'Colby Street', w: 15.5, p: [[522.6, -1035], [518.6, -787.5], [518.3, -548], [516.3, -536], [516.2, -524], [518, -512], [517.4, -440]] },
  hillegass: { name: 'Hillegass Avenue', w: 19.1, p: [[728.6, -1033.3], [725.2, -850], [723.5, -650]] },
  s63e: { name: '63rd Street', w: 17.4, p: [[405.1, -960.7], [510.1, -965.4], [535.2, -948.2], [544.2, -946], [715, -952]] },
  s62e: { name: '62nd Street', w: 18.7, p: [[530, -833.8], [715, -840.4]] },
  s61e: { name: '61st Street', w: 18.4, p: [[530, -721.2], [712, -727.7]] },
  forest: { name: 'Forest Street', w: 18.4, p: [[440.6, -432.7], [505, -378.7], [533.2, -356.3], [632, -274.9], [772.1, -157], [799.7, -134.7]] },
  oakgrove: { name: 'Oakgrove Avenue', w: 18.6, p: [[602.2, -310.4], [610.1, -332.1], [638.6, -366.1], [646.6, -374.4], [663.2, -389.5], [690, -409.9], [719.7, -426.8], [740.3, -436.4], [890, -487.9]] },
  college: { name: 'College Avenue', w: 18.3, p: [[914.2, -771], [905.3, -564.7], [900.6, -411.8], [898.2, -356], [896.8, -345]] },
  miles: { name: 'Miles Avenue', w: 18.4, p: [[890.3, -384.3], [789.9, -350], [767, -341], [756.3, -335.5], [736.2, -322.4], [726.7, -315], [716.9, -305.9], [698.9, -287.4], [688.6, -279.8], [669.9, -271.8], [659.6, -269.3]] },
  miles2: { name: 'Miles Avenue', w: 18.3, p: [[633.4, -252.1], [467.1, -51.6], [458.4, -43.3], [450.8, -34.1], [444.2, -24], [326.1, 119.7], [156.6, 329.8], [149.8, 340.1], [142.1, 349.6], [133.5, 358.2], [86.3, 416], [77.4, 424.9], [66, 432]] },
  locksley: { name: 'Locksley Avenue', w: 13, p: [[688.6, -204.6], [554.7, -40.3], [277.9, 302.7]] },
  shafter: { name: 'Shafter Avenue', w: 18.2, p: [[749.9, -159.1], [467.5, 189.9], [336, 354.9], [274.7, 429.9], [266, 438.6], [258.3, 448], [251.6, 458.2], [227.6, 487.6], [219.8, 499], [208.4, 524.1], [195.8, 561.5], [192.7, 574.3], [187.7, 585.3], [172.1, 631.4]] },
  boyd: { name: 'Boyd Avenue', w: 13, p: [[811.1, -112.8], [528.6, 236.7], [394.8, 404.6]] },
  lawton: { name: 'Lawton Avenue', w: 18.7, p: [[757.9, 75.9], [385.5, 539.6], [373.7, 560.8], [333.8, 646.1]] },
  hudson: { name: 'Hudson Street', w: 23, p: [[396.2, -191.5], [499.4, -106.2], [519.1, -91.4], [731.8, 82.7]] },
  clifton: { name: 'Clifton Street', w: 18.7, p: [[225, 12.2], [449.9, 193.8], [466.6, 210.8], [680, 384]] },
  cavour: { name: 'Cavour Street', w: 18.5, p: [[91.1, 176.6], [253.9, 310.2], [262.4, 318.1], [334, 377.2], [547.9, 551.1]] },
  avon: { name: 'Avon Street', w: 18.4, p: [[158.7, 355.9], [249.5, 430.2]] },
  maple2: { name: 'Maple Street', w: 14.7, p: [[-39.5, 291.5], [-24.4, 309.3], [-6.3, 343], [-1.3, 354.4], [-3.7, 426.3]] },
  maple: { name: 'Maple Street', w: 18.4, p: [[-13.2, 442.3], [-16.1, 466.3], [-92.2, 685]] },
  webster: { name: 'Webster Street', w: 18.2, p: [[111.5, 483.9], [31.1, 715]] },
  manila: { name: 'Manila Avenue', w: 18.9, p: [[586.3, 534.9], [577.2, 544], [567.2, 551.9], [556.3, 558.8], [533.7, 569.4], [522.1, 573.3], [511.1, 578.1], [500.6, 584.2], [490.1, 591.8], [461.9, 617.3], [458.6, 630], [453.3, 641.8], [449.8, 652.1], [446.1, 700.4], [450.7, 725.5], [450.7, 764.8]] },
  coronado: { name: 'Coronado Avenue', w: 15.5, p: [[688.4, 612.1], [671.6, 593.2], [661.2, 586.4], [639.7, 583], [631.1, 585.4], [622.7, 590.1], [615.9, 596.8], [558, 684.6], [494.4, 783]] },
  diamond: { name: 'Diamond Street', w: 18.3, p: [[689.3, 614.8], [681.2, 638.7], [640.2, 700.3], [565.5, 815.9]] },
  racine: { name: 'Racine Street', w: 18.3, p: [[15.6, -659.2], [13.7, -682.8], [13.7, -694.7], [11.9, -706.4], [7.1, -767.8], [-9.6, -1000]] },
  maccall: { name: 'Maccall Street', w: 19.5, p: [[-438.2, -252], [-453.1, -578.5]] },
  brown: { name: 'Brown Street', w: 15, p: [[-364.3, -467.2], [-369.5, -577.8]] },
  howell: { name: 'Howell Street', w: 15.6, p: [[385.2, -403], [368.9, -416], [357.5, -434], [354.5, -516.3], [355.5, -528.4], [352, -552.5], [351.6, -564.6], [352.5, -576.7], [352.1, -588.8], [353.1, -600.9], [352.7, -612.9], [351, -625]] },
  hermann: { name: 'Hermann Street', w: 18.5, p: [[285, -383.2], [257.5, -260.7]] },
  martin: { name: 'Martin Street', w: 18.7, p: [[349.7, -320], [415.8, -265.3]] },
  miranda: { name: 'Miranda Street', w: 18.2, p: [[142.7, -207.7], [164.3, -200.9], [183.9, -190.7], [223.5, -161.4], [281.1, -113.8]] },
  grace: { name: 'Grace Avenue', w: 14.5, p: [[-1327.8, -388.7], [-1285.8, -394.3]] },
  s53e: { name: '53rd Street', w: 18.3, p: [[-268, 229.7], [-174.5, 225.7], [-162.8, 225.8]] },
  s60w: { name: '60th Street', w: 17.9, p: [[-1324.3, -515.3], [-1310.7, -515.7], [-1297.1, -517.7]] },
  s60x: { name: '60th Street', w: 11.6, p: [[-1288.9, -556.1], [-1289.8, -543.8], [-1289.6, -531.6], [-1292.3, -507]] },
  ayala: { name: 'Ayala Avenue', w: 18.4, p: [[436.4, -513.6], [437.8, -467.9], [431.9, -445], [279.2, -258.1], [253.2, -232.3], [247.8, -220.8], [240.8, -210.8], [179.1, -135.3], [93.7, -35.4]] },
  rose: { name: 'Rose Street', w: 18.5, p: [[100.3, -540.1], [123.9, -548.2], [342, -556.4]] },
  rose2: { name: 'Rose Street', w: 18.3, p: [[361.9, -527], [510.1, -532.6]] },
  vicente: { name: 'Vicente Street', w: 18.5, p: [[63.3, 91], [87.8, -17.4], [91.8, -28.6], [97.3, -39.5], [101, -74.8], [124.6, -177.5]] },
  hardy: { name: 'Hardy Street', w: 15.1, p: [[339.9, -133.4], [439.9, -50.2]] },
  north: { name: 'North Street', w: 17.6, p: [[197.3, -953.8], [300, -957.8]] },
  north2: { name: 'North Street', w: 17.1, p: [[8.1, -944.7], [162.3, -951.9]] },
  s61r: { name: '61st Street', w: 18.1, p: [[-261.6, -727.7], [-238.7, -739.2], [-4, -747.5]] },
  s61t: { name: '61st Street', w: 18.4, p: [[21.4, -703.9], [101.9, -707.1], [113.3, -710]] },
  s62r: { name: '62nd Street', w: 18.8, p: [[-261.5, -811.3], [-238.2, -821.8], [-11.9, -830.6]] },
  s62t: { name: '62nd Street', w: 18.5, p: [[18.2, -783.9], [129.5, -789.1]] },
  s63r: { name: '63rd Street', w: 18.6, p: [[-250.1, -910.6], [-18, -920.3]] },
  s63t: { name: '63rd Street', w: 18.3, p: [[16, -864.4], [148, -870.5]] },
  s61o: { name: '61st Street', w: 17.4, p: [[-535.9, -672.8], [-282, -684.4]] },
  poirier: { name: 'Poirier Street', w: 17, p: [[-548, -753.5], [-282, -766.6]] },
  s62o: { name: '62nd Street', w: 17.1, p: [[-552, -834.9], [-292.8, -846.9], [-280.9, -846.8]] },
  s63o: { name: '63rd Street', w: 17.4, p: [[-556, -915.6], [-279.9, -927.9]] },
  s63m: { name: '63rd Street', w: 17.9, p: [[180.1, -872.2], [385.2, -879.6]] },
  s62m: { name: '62nd Street', w: 18.9, p: [[160.2, -790.1], [254.9, -794.5], [385.1, -798.9]] },
  s61m: { name: '61st Street', w: 18.4, p: [[150.1, -709.3], [258.6, -714.2], [427.6, -720], [439.7, -719.6]] },
};
/** Electric railroads: which tracks lie in which street. The Santa Fe on Lowell Street ran by steam. */
export const WIRED = { adeline: ['krE', 'krW', 'kr1', 'spE', 'spW'], stanford: ['spE', 'spW'], california: ['cal'], occidental: ['cal'] };
/** Inside the ground modelled in detail, m metres from its edge? */
export const inNear = (x, z, m = 0) => x > NEAR[0] + m && x < NEAR[2] - m && z > NEAR[1] + m && z < NEAR[3] - m;
/** Roadways whose name none of the sheets gives. */
export const LANES = [[[662, -514.1], [889.9, -592.2]]];
/** Half the distance between a line's two tracks at x. The survey shows the Key Route's tracks joining just west of Telegraph Avenue, and one track from there to Claremont. */
export const gauge = (k, x) => { const S = STREETS[k], o = S.rail === 2 ? 1.75 : 1.68; return S.one ? o * (1 - smooth(S.one[0], S.one[1], x)) : o; };
export class World {
  static async load() { const r = await fetch('data/town.json'); if (!r.ok) throw new Error('survey data: HTTP ' + r.status); return new World(await r.json()); }
  constructor(D) {
    const ter = D.find(d => d.kind === 'terrain'); this.coef = ter.coef; this.fix = { ...ter.fix, m: ter.fix.v.length / ter.fix.n, h: Float32Array.from(ter.fix.v, v => v / 100) }; this.blocks = D.filter(d => d.kind === 'block').map(b => ({ ...b, p: polyArea(b.p) > 0 ? b.p : b.p.slice().reverse() }));
    this.houses = D.filter(d => d.kind === 'b'); this.tanks = D.find(d => d.kind === 'tanks').p; this.key = D.find(d => d.id === 'keyroute').p; this.creeks = D.filter(d => d.kind === 'line' && d.id !== 'keyroute').map(d => d.p); this.tracks = D.filter(d => d.kind === 'track');
    widen(this.park = this.blocks.find(b => b.id === 'park'));
    for (const b of this.blocks) { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const q of b.p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); } b.bb = [x0, z0, x1, z1]; b.c = polyCenter(b.p); }
  }
  poly(x, z) { const c = this.coef; x /= 500; z /= 500; return c[0] + c[1] * x + c[2] * z + c[3] * x * x + c[4] * x * z + c[5] * z * z + c[6] * x * x * x + c[7] * x * x * z + c[8] * x * z * z + c[9] * z * z * z; }
  /** The first survey's levels are one smooth surface. Farther out the 118 levels on the new sheets leave it by up to ten metres; this grid holds the difference, nothing at all under the first sheets. */
  off(x, z) { const F = this.fix, u = clamp((x - F.at[0]) / F.step, 0, F.n - 1.0001), v = clamp((z - F.at[1]) / F.step, 0, F.m - 1.0001), i = Math.floor(u), j = Math.floor(v), a = j * F.n + i, h = F.h, p = lerp(h[a], h[a + 1], u - i); return lerp(p, lerp(h[a + F.n], h[a + F.n + 1], u - i), v - j); }
  /** Bare ground (roadway level). Beyond the survey the land falls to the bay and climbs to the hills. */
  terr(x, z) { const a = clamp(x, NEAR[0], NEAR[2]), b = clamp(z, NEAR[1], NEAR[3]); return a === x && b === z ? this.poly(x, z) + this.off(x, z) + lot(x, z) : this.poly(a, b) + this.off(a, b) + far(x, z) - far(a, b); }
  blockAt(x, z, pad = 0) { this.lots ||= squareIndex(this.blocks, b => b.bb, 40, 4); for (const b of pad > 4 ? this.blocks : this.lots(x, z)) { const q = b.bb; if (x < q[0] - pad || x > q[2] + pad || z < q[1] - pad || z > q[3] + pad) continue; if (inPoly(x, z, b.p)) return b; if (pad) { const n = b.p.length; for (let i = 0; i < n; i++) if (segDist(x, z, b.p[i], b.p[(i + 1) % n]) < pad) return b; } } return null; }
  /** Within m metres of the middle of a railroad track (Adeline, Stanford, Lowell and Occidental Streets; the Key Route on 55th Street is keyLevel's business)? */
  onTrack(x, z, m) { for (const t of this.tracks) { const q = t.bb ||= t.p.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [1e9, 1e9, -1e9, -1e9]); if (x < q[0] - m || x > q[2] + m || z < q[1] - m || z > q[3] + m) continue; for (let i = 1; i < t.p.length; i++) if (segDist(x, z, t.p[i - 1], t.p[i]) < m) return true; } return false; }
  /** The blocks so near to b that their sidewalks would run into each other. */
  near(b) { const o = b.bb, m = WALK * 2; return b.by ??= this.blocks.filter(q => q !== b && q.bb[0] < o[2] + m && q.bb[2] > o[0] - m && q.bb[1] < o[3] + m && q.bb[3] > o[1] - m && (b.p.some(v => polyDist(...v, q.p) < m) || q.p.some(v => polyDist(...v, b.p) < m))); }
  /** A lot other than b's own at (x, z), pad metres of sidewalk included: only where two blocks meet without a proper street between them. */
  beside(b, x, z, pad = 0) { return this.near(b).find(q => inPoly(x, z, q.p) || (pad && polyDist(x, z, q.p) < pad)); }
  /** The line d metres outside a block as points [x, z, dx, dz] every `step` metres. Blocks that share a boundary are gone round together; the lots are always on the same hand. */
  round(b, d, step) {
    const all = [b, ...this.near(b).filter(q => b.p.filter(v => polyDist(...v, q.p) < .5).length > 1)], out = []; for (const q of all) { let R = []; const p = q.lot || q.p; walkLine(offsetEdges(polyArea(p) > 0 ? p : p.slice().reverse(), d).flat(), step, (x, z, dx, dz) => R.push([x, z, dx, dz]), true); if (all.length > 1) { const n = R.length, cut = R.map(p => all.some(o => o !== q && (inPoly(p[0], p[1], o.p) || polyDist(p[0], p[1], o.p) < d - .05))), i = cut.findIndex((c, k) => c && !cut[(k + 1) % n]); if (i >= 0) R = R.map((_, k) => (i + 1 + k) % n).filter(k => !cut[k]).map(k => R[k]); } out.push(...R); }
    return out;
  }
  /** Where feet stand: sidewalks and blocks are a step up from the roadway. */
  h(x, z) { return this.terr(x, z) + (this.blockAt(x, z, WALK) ? RAISE : 0); }
  /** The Key Route's own level: it climbs the kerb where the survey shows it leaving 55th Street to cross block 5264 on its own right of way. */
  keyLevel(x, z) { let n = 0; if (x > 48 && x < 192) for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) if (this.blockAt(x + a, z + b, WALK)) n++; return this.terr(x, z) + (RAISE + .06) * n / 5; }
}
// ---- made ground ---------------------------------------------------------------------------------
/** The lots on the west side of Shattuck below 60th Street stand fourteen inches above the walk, as the photograph of No. 5965 shows, with the lawns falling
 *  away over the last few feet and that house's path dropping a step to the pavement. In the frame of the house: u metres north of its middle, d metres in
 *  from the lot line. LOTGL is the same shape for the shaders. */
export function lot(x, z) {
  const a = x + 297.83, b = z + 554.95; if (a < -26 || a > 16.5 || b < -38 || b > 34) return bank(x, z) + shelf(x, z) - dip(x, z); const u = -.04299 * a - .99908 * b, d = 13.85 + .04825 * u - .99908 * a + .04299 * b; if (d <= 0) return 0;
  const cut = (1 - smooth(.8, 1.15, d)) * (1 - smooth(0, .2, Math.abs(u + 1.16) - .5 - .7 * clamp(1 - d / .66)));
  return (.19 * smooth(0, .85, d) + .235 * smooth(-.2, 5.2, d)) * smooth(-31, -19, u) * (1 - smooth(20, 33, u)) * (1 - smooth(25, 38, d)) * (1 - cut);
}
/** The corner across 58th Street from the race course stands four to five feet above the street: the lidar survey of today measures it, and the photograph of 1912 has the bungalow there,
 *  its hedge and a white pole at that height. A bank falls to both streets; toward the corner and to the east the lots come down to the level of the walk. a metres in from Shattuck Avenue, b metres in from 58th Street. */
export function bank(x, z) {
  if (x < -266 || x > -184 || z < -416 || z > -336) return 0; const a = x + 264.61 - .0054 * (z + 338.32), b = -.0758 * (x + 264.61) - .99713 * (z + 338.32); if (a <= 0 || b <= 0) return 0;
  return (1.2 + .3 * smooth(10, 32, a)) * smooth(0, 2.5, b) * smooth(0, 13 - 10.4 * smooth(4, 16, b), a) * (1 - .5 * smooth(36, 50, a) - .5 * smooth(52, 76, a)) * (1 - smooth(56, 74, b));
}
/** Across Telegraph Avenue from the gate the shops stand on made ground: level from the iron shop to the billboards, a foot and more above the natural slope. The walk falls with it to the poles at the edge of the road.
 *  Measured in the photograph of the entrance: the foot of the shops is 1.20 m above the walk at the gate, the foot of the pole .70 m. a metres south of the middle of the flats, b metres in from the lot line. */
export const SHELF = { x: 29.525, z: -218.805, ax: -.2274, az: .9738 };
export function shelfAt(x, z) { const p = x - SHELF.x, q = z - SHELF.z; return [SHELF.ax * p + SHELF.az * q, SHELF.az * p - SHELF.ax * q]; }
export function shelf(x, z) {
  if (x < 14 || x > 66 || z < -262 || z > -172) return 0; const [a, b] = shelfAt(x, z); if (b <= -WALK || b >= 24) return 0;
  return Math.min(.41, .35 + .0085 * a) * smooth(-35, -21, a) * (1 - smooth(14, 34, a)) * (b < 0 ? 1 + b / WALK : 1 - b / 24);
}
/** In front of the park the walk of Telegraph Avenue was wider than elsewhere. The photograph of 1912, taken there, has the curb in line with the front of the gate, five and a third metres out from the lots.
 *  The block's outline `p` moves out by the difference, so that the curb and all that goes by it follow: poles, trees, stops, wheels. `lot` stays the surveyed line and `wide` is the side it is about. */
export const WIDE = 1.66;
export function widen(b) {
  const p = b.p, n = p.length, X = (i) => p[i][0] + p[(i + 1) % n][0]; let e = 0; for (let i = 1; i < n; i++) if (X(i) > X(e)) e = i; const f = (e + 1) % n, A = p[e], B = p[f], l = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = (B[1] - A[1]) / l, nz = -(B[0] - A[0]) / l;
  const out = (q, from) => { const dx = q[0] - from[0], dz = q[1] - from[1], k = WIDE / (dx * nx + dz * nz); return [q[0] + dx * k, q[1] + dz * k]; }; b.lot = p; b.wide = e; b.p = p.map((q, i) => i === e ? out(q, p[(e + n - 1) % n]) : i === f ? out(q, p[(f + 1) % n]) : q);
}
/** Inside the gate the park lies four steps lower than the sidewalk of Telegraph Avenue: a postcard shows the stairs, and another was taken from the top of them.
 *  The walk is level for the first 36 metres, then the natural slope has caught up with it. u metres in from the back of the gate's rooms, v metres north of its middle. */
export const GATE = { x: -16.97, z: -178.485, dx: -.9772, dz: -.2124 };
export function dip(x, z) {
  if (x < -62 || x > -4 || z < -216 || z > -146) return 0; const a = x - GATE.x, b = z - GATE.z, u = a * GATE.dx + b * GATE.dz, v = -a * GATE.dz + b * GATE.dx; if (u < -1.2) return 0;
  return smooth(-1.2, 0, u) * Math.max(0, .5285 - .01522 * u + .00766 * v) * (1 - smooth(v > 0 ? 14 : 13, v > 0 ? 30 : 28, Math.abs(v)));
}
export const LOTGL = `float dip(vec2 p){if(p.x<-62.||p.x>-4.||p.y<-216.||p.y>-146.)return 0.;vec2 q=p-vec2(-16.97,-178.485);float u=-.9772*q.x-.2124*q.y,v=.2124*q.x-.9772*q.y;if(u<-1.2)return 0.;
return smoothstep(-1.2,0.,u)*max(0.,.5285-.01522*u+.00766*v)*(1.-(v>0.?smoothstep(14.,30.,v):smoothstep(13.,28.,-v)));}
float bank(vec2 p){if(p.x<-266.||p.x>-184.||p.y<-416.||p.y>-336.)return 0.;float a=p.x+264.61-.0054*(p.y+338.32),b=-.0758*(p.x+264.61)-.99713*(p.y+338.32);if(a<=0.||b<=0.)return 0.;
return (1.2+.3*smoothstep(10.,32.,a))*smoothstep(0.,2.5,b)*smoothstep(0.,13.-10.4*smoothstep(4.,16.,b),a)*(1.-.5*smoothstep(36.,50.,a)-.5*smoothstep(52.,76.,a))*(1.-smoothstep(56.,74.,b));}
float shelf(vec2 p){if(p.x<14.||p.x>66.||p.y<-262.||p.y>-172.)return 0.;vec2 q=p-vec2(29.525,-218.805);float a=-.2274*q.x+.9738*q.y,b=.9738*q.x+.2274*q.y;if(b<=-3.66||b>=24.)return 0.;
return min(.41,.35+.0085*a)*smoothstep(-35.,-21.,a)*(1.-smoothstep(14.,34.,a))*(b<0.?1.+b/3.66:1.-b/24.);}
float lot(vec2 p){float a=p.x+297.83,b=p.y+554.95;if(a<-26.||a>16.5||b<-38.||b>34.)return bank(p)+shelf(p)-dip(p);float u=-.04299*a-.99908*b,d=13.85+.04825*u-.99908*a+.04299*b;if(d<=0.)return 0.;
float cut=(1.-smoothstep(.8,1.15,d))*(1.-smoothstep(0.,.2,abs(u+1.16)-.5-.7*clamp(1.-d/.66,0.,1.)));
return (.19*smoothstep(0.,.85,d)+.235*smoothstep(-.2,5.2,d))*smoothstep(-31.,-19.,u)*(1.-smoothstep(20.,33.,u))*(1.-smoothstep(25.,38.,d))*(1.-cut);}
`;
/** How finely the ground must be drawn along an edge to follow it: metres. */
export function lotGrain(p, q, most) {
  if (Math.max(p[0], q[0]) > -62 && Math.min(p[0], q[0]) < -4 && Math.max(p[1], q[1]) > -216 && Math.min(p[1], q[1]) < -146) { /* the hollow behind the gate */
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.5)); let m = most; for (let i = 0; i <= n; i++) { const x = lerp(p[0], q[0], i / n), z = lerp(p[1], q[1], i / n), u = (x - GATE.x) * GATE.dx + (z - GATE.z) * GATE.dz; if (x > -62 && x < -4 && z > -216 && z < -146) m = Math.min(m, u > -1.8 && u < .6 ? .45 : 5); } return m;
  }
  if (Math.max(p[0], q[0]) > 14 && Math.min(p[0], q[0]) < 66 && Math.max(p[1], q[1]) > -262 && Math.min(p[1], q[1]) < -172) return Math.min(most, 5); /* the made ground across from the gate */
  if (Math.max(p[0], q[0]) > -266 && Math.min(p[0], q[0]) < -184 && Math.max(p[1], q[1]) > -416 && Math.min(p[1], q[1]) < -336) { /* the bank at 58th Street and Shattuck Avenue */
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.5)); let m = most; for (let i = 0; i <= n; i++) { const x = lerp(p[0], q[0], i / n), z = lerp(p[1], q[1], i / n); if (x < -266 || x > -184 || z < -416 || z > -336) continue; const a = x + 264.61, b = -.0758 * a - .99713 * (z + 338.32); m = Math.min(m, a > 78 || b > 76 ? most : b < 3.2 || a < 4 ? .9 : a < 14 ? 2.5 : 7); } return m;
  }
  if (Math.max(p[0], q[0]) < -324 || Math.min(p[0], q[0]) > -280 || Math.max(p[1], q[1]) < -593 || Math.min(p[1], q[1]) > -520) return most;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(l / 1.5)); let m = most;
  for (let i = 0; i <= n; i++) { const a = lerp(p[0], q[0], i / n) + 297.83, b = lerp(p[1], q[1], i / n) + 554.95; if (a < -26 || a > 17 || b < -38 || b > 34) continue; const u = -.04299 * a - .99908 * b, d = 13.85 + .04825 * u - .99908 * a + .04299 * b; m = Math.min(m, d < 1.6 && Math.abs(u + 1.16) < 2.2 ? .3 : d < 1.6 ? .8 : d < 7 ? 1.6 : 6); }
  return m;
}
// ---- the setting: bay to the west, hills to the east ------------------------------------------
const C8 = Math.cos(8 * Math.PI / 180), S8 = Math.sin(8 * Math.PI / 180);
export const toEN = (x, z) => [C8 * x + S8 * z, S8 * x - C8 * z], fromEN = (e, n) => [C8 * e + S8 * n, S8 * e - C8 * n];
export const SEA = -36.8;
const RIDGE = [[9.5, -8, 430], [7.86, -3.3, 500], [6.5, .67, 545], [4.87, 2.45, 505], [2.95, 4.2, 540], [1.2, 7.2, 410], [-1.2, 11, 300], [-3, 16, 240]];
const PEAKS = [[-8.85, -3.8, 108, .55, .9], [-12.4, -4.6, 92, 1.1, .9], [-13.6, -5.2, 105, 1.2, 1.2], [-15.2, -6.5, 130, 1.6, 1.8], [-16, -10.2, 285, 1.5, 1.7], [-14.2, -9.6, 120, 2, 2], [-13.4, -12.8, 400, 2.5, 1.5], [-14.7, 1.9, 242, 1.1, .95], [-16.9, 3.7, 215, 1.2, 1.6], [-20.6, -1.3, 290, 2.6, 1.3], [-22.5, 2.5, 330, 2.5, 2], [-29, 8.9, 800, 3.4, 1.9], [-25, 7.5, 420, 3, 2.2], [-24, 12, 240, 4, 3], [2.7, -1.7, 70, .9, .8], [2.5, 1.9, 120, .7, .6], [3.6, -3.2, 120, 1.2, 1]];
/** Metres above the park, from remembered topography: enough for the right skyline in every direction. */
export function far(x, z) {
  const [e0, n0] = toEN(x, z), e = e0 / 1000, n = n0 / 1000; let d = 1e9, top = 0;
  for (let i = 0; i < RIDGE.length - 1; i++) { const a = RIDGE[i], b = RIDGE[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((e - a[0]) * dx + (n - a[1]) * dy) / (dx * dx + dy * dy)), q = Math.hypot(e - a[0] - dx * t, n - a[1] - dy * t); if (q < d) { d = q; top = lerp(a[2], b[2], t); } }
  const east = e + n * .22 > 0 ? 1 : 0; const ns = vnoise(e * 2.1 + 9, n * 2.1) * .55 + vnoise(e * 5.3, n * 5.3 + 4) * .28 + vnoise(e * 12, n * 12) * .17;
  let h = -36.8 * smooth(0, 1, clamp(-e / 2.9)) ** .8 + Math.max(0, e) * 16; h = Math.max(h, SEA - 6);
  const hill = top * Math.exp(-((d / 1.75) ** 2)) * (.56 + .56 * ns) + 90 * Math.exp(-((d / 3.0) ** 2)) * ns; h += hill * (east || d < 3 ? 1 : 0);
  if (e < -2.5) { const shore = -2.95 - .25 * Math.sin(n * 1.7) - .5 * smooth(1, 5, n) - (n < -3 ? .4 : 0); if (e < shore) h = SEA - 5; for (const p of PEAKS) { if (p[0] > -5) continue; const k = Math.exp(-(((e - p[0]) / p[3]) ** 2 + ((n - p[1]) / p[4]) ** 2)); if (k > .02) h = Math.max(h, SEA - 5 + (p[2] + 5) * k * (.8 + .4 * ns)); } }
  else for (const p of PEAKS) if (p[0] > 0) h += p[2] * Math.exp(-(((e - p[0]) / p[3]) ** 2 + ((n - p[1]) / p[4]) ** 2)) * (.7 + .6 * ns);
  return h;
}
