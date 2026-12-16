// Stage times and displacement onsets are in seconds. Marks use 320 × 240 image coordinates.
const tasks = [
 {
  id:'drawer', kind:'static', title:['Drawer storage','抽屉收纳'], rates:[56,78],
  description:['Open the drawer, put the toy inside and push the drawer fully shut.','拉开抽屉，抓起玩偶放入，再将抽屉完全推合。'],
  clips:{
   gls:[[0,'Open the drawer','拉开抽屉'],[11,'Grasp the toy','抓取玩偶'],[17,'Place the toy inside','放入抽屉'],[22.5,'Close the drawer','推合抽屉']],
   flow:[[0,'Pull the handle','拉动把手'],[13,'Reach for the toy','接近玩偶'],[17,'Attempt a grasp','尝试抓取'],[25.7,'Toy stays on the table','玩偶留在桌面上']]
  }
 },
 {
  id:'transport',kind:'static',title:['Upright cup transport','持杯定姿搬运'],rates:[67,86],
  description:['Move the cup from the raised platform to the table while keeping it upright.','从高台上拿起带柄杯，保持杯身直立并移至桌面。'],
  clips:{
   gls:[[0,'Approach the cup','接近杯子'],[8,'Grasp the handle','握住杯柄'],[13,'Carry upright','保持直立搬运'],[18,'Set down and release','落杯并释放']],
   flow:[[0,'Approach the cup','接近杯子'],[7,'Reach for the handle','手指接近杯柄'],[10,'Attempt a grasp','尝试抓取'],[13,'Cup stays on the box','杯子留在高台上']]
  }
 },
 {
  id:'insertion',kind:'static',title:['Narrow-slot insertion','窄槽插入'],rates:[38,64],
  description:['Align the yellow insert with the rigid fixture and seat it fully.','将黄色插块与刚性槽口精细对齐，沿轴向插入到位。'],
  clips:{
   gls:[[0,'Grasp the insert','抓取插块'],[7,'Lift and transfer','提起并搬运'],[10,'Align with the slot','对准槽口'],[14,'Insert and release','插入并释放']],
   flow:[[0,'Reach for the insert','接近插块'],[6,'Grasp and lift','抓取并提起'],[10,'Approach the slot','接近槽口'],[14,'Insert stays above the slot','插块停在槽口上方']]
  }
 },
 {
  id:'placement',kind:'static',title:['Fixed coaster placement','固定杯垫放置'],rates:[15,36],rtcRate:19,
  description:['Center the cup on a soft wedge-shaped coaster so it stays upright after release.','对准柔软的楔形杯垫中心，松手后让杯子稳定直立。'],
  clips:{
   gls:[[0,'Approach the cup','接近杯子'],[12,'Wrap fingers around the cup','合指抓杯'],[18,'Move over the coaster','移至杯垫上方'],[26,'Center the cup','对准杯垫中心'],[33,'Release and withdraw','松手并撤回']],
   detail:[[0,'Place near the edge','靠近边缘放置'],[1.2,'Let go of the cup','松开杯子'],[2,'Cup tips over','杯子倾倒']]
  }
 },
 {
  id:'cup-shift',kind:'dynamic',title:['Cup shift','抓取物移位'],rates:[4,11,29],times:[46.1,41.7,36.1],
  description:['The cup moves during approach, forcing the hand to change its grasp position.','杯子在机械手接近时被移开，机器人需调整抓取位置。'],
  clips:{
   gls:[[0,'Approach the cup','接近杯子'],[5.65,'Cup shifts','杯子移位'],[8,'Redirect the grasp','调整抓取位置'],[18,'Carry the cup','搬运杯子'],[24,'Align over the coaster','对准杯垫']],
   flow:[[0,'Approach the cup','接近杯子'],[6.1,'Cup shifts','杯子移位'],[10,'Reach again','再次接近'],[22,'Attempt a grasp','尝试抓取'],[35,'Cup tips over','杯子倾倒']],
   rtc:[[0,'Approach the cup','接近杯子'],[2.35,'Cup shifts','杯子移位'],[6,'Adjust the reach','调整接近方向'],[20,'Attempt a grasp','尝试抓取'],[24,'Cup tips over','杯子倾倒']]
  },
  shifts:{gls:5.65,flow:6.1,rtc:2.35},
  marks:{
    gls:[[5.2,207,50],[5.6,207,50],[6,201,59],[6.6,197,63],[7,191,72],[7.5,186,83],[10,186,83]],
    flow:[[5.4,160,86],[6.1,159,87],[6.8,151,87],[7.3,140,87],[7.9,133,86],[10,132,86]],
    rtc:[[1.7,138,63],[2.3,138,63],[2.8,129,66],[3.5,120,72],[3.8,119,73],[4.2,104,76],[4.6,104,76],[5.2,98,77],[7,98,77]]
  }
 },
 {
  id:'coaster-shift',kind:'dynamic',title:['Coaster shift','目标杯垫移位'],rates:[6,14,33],times:[41.3,35.7,32.8],
  description:['The hand must follow the displaced coaster before releasing the cup.','搬运途中杯垫被推移，机械手需在松手前对准新位置。'],
  clips:{
   gls:[[0,'Grasp the cup','抓取杯子'],[13,'Lift and carry','提起并搬运'],[17.55,'Coaster shifts','杯垫移位'],[21,'Correct the approach','修正接近轨迹'],[30,'Align with the new target','对准新位置'],[40,'Release the cup','释放杯子']],
   flow:[[0,'Grasp the cup','抓取杯子'],[5,'Carry the cup','搬运杯子'],[7.8,'Coaster shifts','杯垫移位'],[11,'Approach the edge','接近杯垫边缘'],[29.5,'Cup tips over','杯子倾倒']],
   rtc:[[0,'Grasp the cup','抓取杯子'],[7,'Carry the cup','搬运杯子'],[10.55,'Coaster shifts','杯垫移位'],[12,'Cup misses the center','杯子偏离中心'],[22,'Cup tips over','杯子倾倒']]
  },
  shifts:{gls:17.55,flow:7.8,rtc:10.55},
  marks:{
    gls:[[16,158,156],[17.5,158,156],[17.9,170,156],[18.2,170,156],[18.8,183,157],[19.3,188,158],[22,188,158]],
    flow:[[7.2,118,178],[7.8,118,178],[8.6,126,176],[9.3,126,177],[10.2,139,179],[11.1,152,180],[12,153,181]],
    rtc:[[9.7,122,158],[10.6,122,158],[11.2,137,155],[11.6,138,157],[12.2,145,160],[14,145,160]]
  }
 }
];
