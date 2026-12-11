import {campusLifePortal} from './campus-life.js?v=2.2';
import {certificateCard} from './certificates.js?v=30.0';
import {honorsWall} from './honors-motion.js?v=30.0';
import {projects,videos} from './projects.js?v=24.2';
import {projectFormat,topics} from './catalogue.js?v=22.3';
import {audioWorks} from './audio-works.js?v=30.0';
import {paperLibraryMarkup} from './works-library.js?v=37.0';
import {filmWorksMarkup} from './film-works.js?v=2.1';
import {creativeGalleryMarkup,featuredPhotography} from './creative-gallery.js?v=1.0';
const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const assignedProjects=Object.values(projects);
const formats=new Map([
 ['text',{title:'文字类作品',entries:assignedProjects.filter(project=>projectFormat(project.id)==='text')}],
 ['video',{title:'视频类作品',entries:videos.filter(video=>video.id!=='fifth-spring')}],
 ['audio',{title:'音频作品',entries:audioWorks}],
 ['creative',{title:'影像与创意',entries:[featuredPhotography,...assignedProjects.filter(project=>projectFormat(project.id)==='creative')]}],
]);
export function worksFormat(params){
 const format=params.get('format');
 if((!format||format==='text')&&params.get('topic')==='expression')return 'creative';
 return formats.has(format)?format:'text';
}
export function worksRoute(format='text',topic='all',query=''){
 const p=new URLSearchParams({format});if(format==='text'&&topic!=='all')p.set('topic',topic);
 if(format==='text'&&query)p.set('q',query);
 return 'academic/works?'+p;
}
const academicTabs = active => `<nav class="academic-section-tabs" aria-label="学业探索分类"><a href="#/academic/works?format=text" ${active==='works'?'aria-current="page"':''}>作品</a><a href="#/academic/awards" ${active==='awards'?'aria-current="page"':''}>荣誉</a></nav>`;
export function academicIntro(){return `<section class="page academic-hub">
 <div class="academic-topline"><a class="back-link" href="#/home">← 首页</a><span>ACADEMIC PORTFOLIO</span></div>
 <header class="academic-hub-heading"><div><p class="page-label">大学以来的精选记录</p><h1 tabindex="-1">学业探索<span aria-hidden="true">.</span></h1></div><p>这里收录了我大学以来的研究、课程作业、影像与音频创作，<br class="academic-desktop-break">也记录了比赛中的尝试和收获。</p></header>
 <div class="academic-portals">
  <a class="academic-portal portal-works" href="#/academic/works?format=text"><div class="academic-portal-art portfolio-papers" aria-hidden="true"><span class="portal-art-label">SELECTED WORKS</span><img class="portfolio-paper paper-back" src="assets/challenge-cover.webp" alt=""><img class="portfolio-paper paper-front" src="assets/aejmc-poster.webp" alt=""><span class="paper-note">文字 · 视频 · 音频 · 创意</span></div><div class="academic-portal-caption"><div><h2>作品</h2><p>文字作品、视频、音频与创意项目</p></div><span class="academic-portal-arrow" aria-hidden="true">↗</span></div><div class="academic-portal-index">${[...formats.values()].map(({title,entries})=>`<span>${title} <b>${entries.length}</b></span>`).join('')}</div></a>
  <a class="academic-portal portal-awards" href="#/academic/awards"><div class="academic-portal-art honors-composition" aria-hidden="true"><span class="portal-art-label">COMPETITIONS & HONORS</span><div class="honor-orbit"><svg viewBox="0 0 200 200" fill="none"><circle cx="100" cy="86" r="49"/><circle cx="100" cy="86" r="39"/><path d="m100 61 7 16 18 2-14 12 4 18-15-9-15 9 4-18-14-12 18-2 7-16Z"/><path d="m69 126-11 49 28-13 14 21 8-49m15-6 19 47-27-13"/><path d="M45 118c-19-21-23-51-10-78M155 118c19-21 23-51 10-78M39 103l-17-5m11-12-15-9m13-9-12-13m16-4-7-16M161 103l17-5m-11-12 15-9m-13-9 12-13m-16-4 7-16"/></svg></div><div class="honor-art-caption">竞赛成果<br>在校荣誉</div></div><div class="academic-portal-caption"><div><h2>荣誉</h2><p>竞赛经历、项目成果与在校荣誉</p></div><span class="academic-portal-arrow" aria-hidden="true">↗</span></div><div class="academic-portal-index"><span>竞赛与项目</span><span>在校荣誉</span></div></a>
 </div></section>`;}

export function awardsPage(){return `<section class="page academic-awards"><a class="back-link" href="#/academic">← 返回学业探索</a>${academicTabs('awards')}<header class="awards-heading"><span class="page-label">HONORS</span><h1 tabindex="-1">荣誉墙</h1></header>${honorsWall()}
 <section class="award-records" aria-labelledby="competition-heading"><div class="award-section-heading"><h2 id="competition-heading">竞赛奖状</h2><span>COMPETITIONS</span></div><div class="challenge-award-showcase">${certificateCard('awards',0,'challenge-award-feature')}</div><article class="ocean-award-evidence"><span class="card-kind">“中国海油杯”海洋哺乳动物保护创意作品征集活动 · 入选优秀作品</span><h3>${e(audioWorks[0].title)}</h3><a class="award-read" href="#/project/ocean-spirit?from=awards">收听作品 ↗</a><div class="ocean-evidence-thumbs">${certificateCard('oceanSelection',0)}${certificateCard('oceanSelection',1)}</div></article></section>
 <section class="award-projects" aria-labelledby="conference-heading">
  <div class="award-section-heading"><h2 id="conference-heading">会议论文</h2><span>CONFERENCE PAPERS</span></div>
  <div class="award-project-grid">
   <a href="#/project/aejmc?from=awards" class="award-project"><div class="award-project-image"><img src="assets/aejmc-poster.webp" alt="AEJMC入选论文海报" loading="lazy"></div><div><span class="award-project-tag">AEJMC 会议入选论文 · 一作</span><h3 lang="en">${e(projects.aejmc.title)}</h3><p>2026 AEJMC</p><span class="award-read">查看论文与海报 ↗</span></div></a>
   <a href="#/project/bus-demand-2026?from=awards" class="award-project"><div class="award-project-image"><img src="${e(projects["bus-demand-2026"].previewImage)}" alt="含章园站点巴士论文内页" loading="lazy"></div><div><span class="award-project-tag">会议入选论文 · 二作</span><h3>${e(projects["bus-demand-2026"].title)}</h3><p>${e(projects["bus-demand-2026"].conference)}</p><span class="award-read">查看论文 ↗</span></div></a>
  </div>
 </section>
 <section class="award-projects" aria-labelledby="achievement-heading">
  <div class="award-section-heading"><h2 id="achievement-heading">项目经历</h2><span>PROJECT EXPERIENCE</span></div>
  <div class="award-project-grid">
   <article class="award-project"><a href="#/project/challenge?from=awards" class="award-project-image" aria-label="查看大创项目报告与答辩"><img src="assets/challenge-cover.webp" alt="${e(projects.challenge.title)}封面" loading="lazy"></a><div><span class="award-project-tag">大创项目 · 省级大创优秀项目</span><h3>${e(projects.challenge.title)}</h3><p>环境传播</p><div class="project-evidence-links"><a class="award-read" href="#/project/challenge?from=awards">查看报告与答辩 ↗</a><button class="award-read" type="button" data-certificate-group="project" data-certificate-index="0">查看结题证书 ↗</button></div></div></article>
  </div>
 </section>
 <section class="campus-honors" aria-labelledby="campus-heading"><div class="award-section-heading"><h2 id="campus-heading">在校荣誉</h2><span>CAMPUS HONORS</span></div><div class="certificate-grid campus-certificate-grid">${[1,2,3,4,5,6].map(index=>certificateCard('awards',index)).join('')}</div></section></section>`;}
export function worksPage(params,card){
 const format=worksFormat(params);
 const topic=format==='text'&&topics.some(([key])=>key===params.get('topic'))?params.get('topic'):'all';
 const {title,entries}=formats.get(format);
 const tabs=[...formats].map(([key,info])=>`<a href="#/${worksRoute(key)}" ${format===key?'aria-current="page"':''}>${info.title} <small>${info.entries.length}</small></a>`).join('');
 const contents = format==='text' ? paperLibraryMarkup(topics,topic,(params.get('q')||'').slice(0,120))
  : format==='video' ? filmWorksMarkup(entries)
  : format==='creative' ? creativeGalleryMarkup(entries)
  : `<div class="catalogue-status"><span>${title} · ${entries.length} 件</span></div><div class="catalogue-grid">${entries.map(card).join('')}</div>`;
 return `<section class="page works-library ${format==='video'?'film-works':format==='creative'?'creative-works':''}"><a class="back-link" href="#/academic">← 返回学业探索</a>${academicTabs('works')}<div class="works-heading"><div><span class="page-label">精选作品</span><h1 tabindex="-1">${title}</h1></div><nav class="format-tabs" aria-label="作品形式">${tabs}</nav></div>${contents}</section>`;
}
export function lifeOverview(){return `<section class="page life-overview"><a class="back-link" href="#/home">← 首页</a><div class="life-intro"><span class="page-label">生活足迹 / LIFE</span><h1 tabindex="-1">生活，还有很多面。</h1></div><div class="life-portals"><a href="#/life/travel" class="life-portal"><div class="life-portal-image life-travel-cover"><img src="assets/travel/aosen-20261103/aosen-k0a3723-large.webp" alt="我在奥林匹克森林公园南园的秋叶旁"></div><div><h2>旅行相册</h2><span>城市与沿途的风景 ↗</span></div></a>${campusLifePortal()}</div></section>`;}
// Older entry modules still import these two names.
export {campusPage as performancesPage} from './campus-life.js?v=2.2';
export const livePhotos = [];
