import {isTemplate} from './portfolio-edition.js';

const defaultCategories = {
 book: {
  label:'算法与模型',en:'Algorithms & Models',tag:'MODEL',tint:'#ff8fb0',
  blurb:'从数学与算法基础，到机器学习、深度学习与模型优化。',
  courses:['数据结构','离散数学','算法分析','机器学习','深度学习与应用','最优化方法','PyTorch框架'],
 },
 tape: {
  label:'编程与系统',en:'Programming & Systems',tag:'SYSTEM',tint:'#5ce1ff',
  blurb:'程序设计、网络通信与操作系统，构建应用运行的基础。',
  courses:['程序设计基础','人工智能程序设计','JAVA程序设计','计算机网络','操作系统'],
 },
 can: {
  label:'智能应用',en:'Intelligent Applications',tag:'APP',tint:'#9ae86a',
  blurb:'结合人工智能方法与工程工具，完成可交互的智能系统。',
  courses:['人工智能导论','JAVA程序分析框架','智能系统与应用'],
 },
 pouch: {
  label:'数据工程',en:'Data Engineering',tag:'DATA',tint:'#ffc46a',
  blurb:'从数据采集、清洗和预处理，到数据库组织与应用。',
  courses:['数据库原理及应用','数据采集与预处理'],
 },
 capsule: {
  label:'感知与交互',en:'Perception & Interaction',tag:'SENSE',tint:'#c08cff',
  blurb:'融合视觉、语音与移动感知，让系统理解环境并与人交互。',
  courses:['计算机视觉','智能感知与移动计算','语音识别'],
 },
};

export const projectCategories = isTemplate
 ? Object.fromEntries(Object.entries(defaultCategories).map(([kind,category])=>[
   kind,{label:'',en:'',tag:'',tint:category.tint,blurb:'',courses:[]}
 ]))
 : defaultCategories;

export function applyTemplateCategories(categories){
 if(!isTemplate||!categories)return;
 for(const [kind,category] of Object.entries(projectCategories)){
  category.label=categories[kind]?.label||'';
  category.en=categories[kind]?.en||'';
 }
}
