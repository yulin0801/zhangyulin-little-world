const meetingAssets = 'assets/life/aejmc-2026-';

const pictures = [
  [5, '29 号展板上的研究海报', 1707, 1280],
  [6, '海报与展板编号', 1707, 1280],
  [7, '展示区内的研究海报', 1707, 1280],
  [8, '研究海报全貌', 1707, 1280],
  [9, '海报中的实验设计与研究结果', 1707, 1280],
  [10, '从侧面看研究海报', 1707, 1280],
  [11, '海报交流区的参会者', 1707, 1280],
  [12, '年会欢迎展牌', 1707, 1280],
  [13, 'AEJMC Expo 入口指引', 1280, 1707],
  [14, '会议现场注册处', 1707, 1280],
  [15, '分会场的研究汇报', 1707, 1280],
  [1, '同行评审评分表', 522, 2048],
  [2, '评审人给作者与分会的意见', 1080, 1655],
  [3, '视觉传播分会的海报录用通知', 394, 2048],
  [4, 'AEJMC 年会正式邀请函', 1316, 1701]
];

const shenzhenTitleLines = [
  ['中国新闻史学会'],
  ['新闻传播思想史', '专业委员会'],
  ['2026学术年会']
];

const shenzhenPhotos = [
  ['会议主题展板前留影', 2048, 1536],
  ['会议论文集中的站点巴士研究摘要', 1536, 2048],
  ['主会场的新闻学报告', 2048, 1536],
  ['分论坛五的会议屏幕', 1536, 2048],
  ['汇星楼前的参会者合影', 1600, 1067],
  ['分论坛五的主题展牌', 1365, 2048],
  ['《媒介观念和制度的互构与互证》报告现场', 1600, 1067],
  ['开幕致辞现场', 1600, 1067],
  ['分论坛发言现场', 2048, 1536],
  ['《“我的媒介”：个体媒介的数智化进展》报告现场', 1600, 1067],
  ['年会集体合影', 1600, 900],
  ['分论坛交流现场', 1600, 1067],
  ['深圳大学校园标识', 1600, 1067],
  ['年会主题展板前近景留影', 1600, 1067],
  ['分论坛五参会者合影', 1600, 1067]
];

export const campusConferences = [{
  id: 'aejmc-2026',
  route: 'conferences/aejmc-2026',
  title: '2026 AEJMC 年会',
  date: '2026-08-07',
  cover: 6,
  photos: pictures.map(([number, alt, width, height]) => {
    const path = meetingAssets + String(number).padStart(2, '0');
    return {src: path + '.webp', thumb: path + '-thumb.webp', alt, caption: number <= 4 ? alt : '', width, height, isMaterial: number <= 4};
  }),
  documents: [{href: meetingAssets + '16.pdf', title: '会议论文', pages: 10}]
}, {
  id: 'szu-2026',
  route: 'conferences/szu-2026',
  title: shenzhenTitleLines.flat().join(''),
  titleLines: shenzhenTitleLines,
  date: '2026-11-27',
  dateLabel: '2026年11月27–28日',
  location: '深圳大学',
  cover: 0,
  photos: shenzhenPhotos.map(([alt, width, height], index) => {
    const path = 'assets/life/szu-2026-' + String(index + 1).padStart(2, '0');
    return {src: path + '.webp', thumb: path + '-thumb.webp', alt, caption: '', width, height};
  })
}];
