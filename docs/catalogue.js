export const topics = [['all','全部主题'],['hmc','人机传播'],['culture','媒介文化'],['environment','环境传播'],['governance','媒介治理'],['psychology','传播心理'],['interpersonal','人际传播'],['international','国际传播'],['gender','性别传播']];
export const kinds = [['all','全部'],['featured','研究项目'],['course','课程作品'],['video','影像作品']];
export const metadata = {
  "anonymous-question-box": {
    "topic": "psychology",
    "kind": "course"
  },
  "international-communication": {
    "topic": "international",
    "kind": "course"
  },
  "sentencing-and-media-framing": {
    "topic": "gender",
    "kind": "course"
  },
  "two-sessions-data-visualization": {
    "format": "creative",
    "kind": "course"
  },
  "weeklong-cp-report": {
    "topic": "interpersonal",
    "kind": "course"
  },
  "mediated-dating": {
    "topic": "interpersonal",
    "kind": "course"
  },
  "manufacturing-fan-desire": {
    "topic": "culture",
    "kind": "course"
  },
  "happy-again-media-management": {
    "topic": "culture",
    "kind": "course"
  },
  "tietie-private-sharing": {
    "topic": "culture",
    "kind": "course"
  },
  "nanook-shot-analysis": {
    "format": "creative",
    "kind": "course"
  },
  "twenty-first-century-immersive-art": {
    "format": "creative",
    "kind": "course"
  },
  "vr-wildlife-camera": {
    "format": "creative",
    "kind": "course"
  },
  aejmc:{topic:'hmc',kind:'featured',origin:'刷短视频时，越来越逼真的数字人主播让我开始留意：如果知道屏幕另一端是 AI，我们的判断会改变吗？'},
  'bus-demand-2026':{topic:'governance',kind:'featured'},
  challenge:{topic:'environment',kind:'featured'},
  'human-ai-intimacy':{topic:'hmc',kind:'course'},
  'didi-bus':{topic:'governance',kind:'course',origin:'和朋友去黄山旅行时，我们在网上搜到了方便出行的滴滴巴士。一次实际的出行体验，成为这项媒介治理研究的起点。'},
  'fan-gifts':{topic:'culture',kind:'course',origin:'演唱会现场和粉丝群里的交流，让我开始关注粉丝之间的物料互赠：递出去的除了物品，还有什么？'},
  'fan-consumption':{topic:'culture',kind:'course',origin:'演唱会与粉丝群中的日常体验，让我对周边消费背后的情感、认同与关系产生了兴趣。'},
  'pet-adoption':{topic:'psychology',kind:'course'},
  'uncertain-love':{topic:'interpersonal',kind:'course'},
  'concert-development':{topic:'psychology',kind:'course'},
  'trauma-narrative':{topic:'psychology',kind:'course'},
  painter:{topic:'expression',kind:'video'},
  'cat-cafe':{topic:'expression',kind:'video'},
  'sports-news':{topic:'expression',kind:'video'},
  suchao:{topic:'society',kind:'video'},
  'fifth-spring':{topic:'expression',kind:'video'}
};
export const projectFormat = id => metadata[id]?.format || 'text';
export const order = ['aejmc','challenge','bus-demand-2026','anonymous-question-box','international-communication','sentencing-and-media-framing','two-sessions-data-visualization','weeklong-cp-report','mediated-dating','manufacturing-fan-desire','happy-again-media-management','tietie-private-sharing','nanook-shot-analysis','twenty-first-century-immersive-art','vr-wildlife-camera','human-ai-intimacy','didi-bus','fan-gifts','cat-cafe','fan-consumption','uncertain-love','pet-adoption','concert-development','trauma-narrative','painter','sports-news','suchao','fifth-spring'];
