/**
 * FuturePrep · IPRES Behavioral Profile (v4.2) — 구글 시트 집계용 Apps Script
 * 대상 3종 — 초등 고학년(40문항) · 청소년(80문항) · 성인(80문항)
 * https://grace0717.github.io/futureprep-disc/
 *
 * 사용 순서
 *  1. script.google.com → 기존 프로젝트 열기 → 이 파일 전체를 붙여 넣기(덮어쓰기)
 *  2. (처음 설치라면) setupSignature() 실행 → 로그에 운영/연구 시트 URL이 찍힘
 *  3. 배포 → 배포 관리 → 편집(✏️) → 버전: 새 버전 → 배포  ※ 저장만으로는 반영되지 않습니다
 *  4. 편집기에서 selfTestPost() 실행해 'PASS'가 나오면 새 대상 값까지 정상
 */

const VERSION = "CORE 80 · v4.0";
const ELEM_VERSION = "ELEMENTARY 40 · v1.0";
const TYPES = ["D","I","S","C"];
/* 80문항 — 종이 검사지 1~80번 순서 그대로 [유형, 문항] */
const ITEM_DEF = [
["D","나는 상황을 주도하는 능력이 있다."],
["C","나는 예측 가능한 상황이 편하다."],
["C","나는 체계적이며 질서정연하다."],
["I","나는 낙천적이라 좋은 일이 생기기를 기대하며 걱정이 많지 않다."],
["S","나는 조용하며 내성적이다."],
["C","나는 사람들에게 예의 바르고 정중한 사람이다."],
["I","나는 사람들로부터 재미있는 사람이라는 인정을 받기 원한다."],
["D","나는 확신이 있으면 강하게 밀어붙인다."],
["S","나는 사람들에게 부드러운 말투로 말을 한다."],
["I","나는 사람들을 분위기에 따라 믿고 신뢰한다."],
["D","누군가가 일을 제대로 못할 때 답답함을 느껴 내가 직접 나서서 처리한다."],
["C","나는 분석적으로 말을 하고 그에 따라 행동을 한다."],
["S","나는 안정된 삶을 원한다."],
["I","나는 칭찬을 받을 때 가장 큰 동기부여가 된다."],
["S","다른 사람이 만족한다면 나의 희생은 감수할 수 있다."],
["D","나는 말을 할 때 돌려서 하는 것보다 핵심만 말하는 것을 선호한다."],
["I","나는 사람들과 어울리고 수다를 떠는 것을 즐긴다."],
["C","나는 자제력이 뛰어난 사람이다."],
["D","일을 하다 보면 사람들의 마음이 상하는 것은 당연히 감수해야 한다."],
["S","나는 다른 사람의 감정을 배려하느라 내가 원하는 것을 하지 못한다."],
["I","나는 융통성이 많은 조직 분위기를 원한다."],
["S","나는 변화를 좋아하지는 않지만 개선을 위해서 변화하는 것을 받아들인다."],
["D","나는 일을 완수하기 위해서 냉정하게 사람들을 대할 때가 많다."],
["S","나는 모든 상황에서 호응을 잘하는 편이다."],
["I","나는 인기 있는 사람이 되기 위해서 노력한다."],
["C","나는 박식하며 더 많은 지식을 쌓기 위해서 노력한다."],
["D","나는 새로운 것을 시도하는 것이 어렵지 않다."],
["S","나는 헌신적으로 남을 도와준다."],
["I","나는 경기할 때 승패보다는 재미가 더 중요하다."],
["S","나는 좋은 사람이라는 평가를 원한다."],
["S","나는 다른 사람들에게 잘 맞춰 주는 사람이다."],
["D","나는 앞장서서 일을 추진하고 진행시켜 나가는 것을 좋아한다."],
["C","나는 구체적으로 설명된 지시를 원한다."],
["I","나는 재미있는 사람이라는 평가를 자주 듣는다."],
["C","나는 즉흥적으로 판단하는 사람과 일하기 힘들다."],
["D","나는 일을 할 때는 무엇보다 성과에 집중한다."],
["C","나는 과학적 근거가 없는 대화를 하는 것이 무의미하다고 생각한다."],
["D","나는 답답한 것이 너무 싫다."],
["I","나는 친구를 사귀는 것이 별로 어렵지 않다."],
["C","나의 결정이 틀렸을 때 난 그것을 삶의 좋은 경험으로 생각한다."],
["D","나는 목표가 주어지면 반드시 달성한다."],
["I","나는 갑자기 좋아하는 것, 좋아하는 일이 결정되면 진행하기도 한다."],
["I","나는 친절하고 상냥하며 착하다는 평가를 자주 듣는다."],
["D","누가 날 강요하는 것이 싫고 내가 직접 선택하고 주도적으로 행동한다."],
["S","나는 조용하고 침착하며 고독을 즐긴다."],
["S","나 자신보다는 다른 이들을 더 생각하고 돕는다."],
["I","나는 말솜씨가 좋아 설득력이 있다."],
["D","나는 결정을 빨리 내리며 결정을 잘 못하는 사람들을 보면 답답하다."],
["C","나는 합리적으로 결정하는 것을 좋아한다."],
["I","나는 말을 할 때 허풍을 약간 섞어 재미있는 대화를 만든다."],
["C","나는 객관적으로 평가하고 공정한 것을 추구한다."],
["D","나의 능력에 자신감이 있어 과감하고 용감하게 행동한다."],
["S","나는 다른 사람에게 저항하지 않고 복종하는 편이다."],
["C","나는 관찰력이 뛰어나며 신중하게 선택한다."],
["S","나는 서두르지 않기 때문에 열정이 부족하다는 평가를 받는다."],
["I","나는 유머 감각이 있어 대화 분위기를 즐겁게 만들 수 있다."],
["C","나는 이유를 알고 싶어 '왜?'라는 질문을 많이 한다."],
["S","나는 사람들과 대화할 때 따지거나 논쟁을 하는 일은 거의 없다."],
["D","나는 상황이 위험하다고 쉽게 물러서지 않는다."],
["C","나는 까다로운 원칙주의자다."],
["I","나는 장난치거나 농담하는 것을 즐긴다."],
["C","나는 미래에 벌어질 일에 대해서 대비를 한다."],
["S","나는 타인의 말에 쉽게 영향을 받고 잘 흔들린다."],
["I","나는 활발해서 사람들에게 좋은 영향을 준다."],
["D","나는 도전해야 할 대상이 있을 때 더 의욕적으로 일을 한다."],
["S","나는 사람을 잘 믿고 때로는 잘 속는다."],
["I","나는 사교적이며 처음 만난 사람과도 쉽게 사귈 수 있다."],
["C","나는 꼼꼼하며 치밀하게 따져본다."],
["D","나는 경쟁을 즐기며 남에게 지는 것을 싫어한다."],
["S","나는 상대방에게 관대하며 거절을 못한다."],
["I","나의 충동적인 면 때문에 시작은 좋지만 끝마무리가 약하다."],
["S","나의 성과가 좋더라도 그것으로 생색을 내지 않는다."],
["D","나는 의지가 강하며 때로는 고집을 부리기 때문에 독단적이다."],
["C","누군가 나에게 무언가를 요구하거나 부탁을 하면 매우 불편하다."],
["I","나는 충동적으로 물건을 구매할 때가 많다."],
["D","나는 배짱이 있어 과감하게 일을 처리한다."],
["S","나는 남들이 화를 내는 상황에서도 화를 내지 않는다."],
["D","나에게 압력이나 스트레스가 주어지면 나는 공격적인 태도를 보인다."],
["C","나는 불편한 것이 있을 때 충분히 따져보고 개선하고자 노력한다."],
["C","나는 반복되는 일상은 지루하며 변화가 많은 삶의 방식을 좋아한다."]
];
/* 초등 고학년(4~6학년) 40문항 — D/I/S/C 각 10문항, 4단계 × 10문항, 쉬운 말 */
const ITEM_DEF_ELEM=[
["D","모둠 활동에서 먼저 '이렇게 해 보자' 하고 말하는 편이다."],
["I","쉬는 시간에 친구들과 이야기하는 게 가장 재미있다."],
["S","친구가 속상해할 때 조용히 이야기를 들어 준다."],
["C","숙제를 시작하기 전에 무엇부터 할지 순서를 정한다."],
["I","처음 만난 친구에게도 먼저 말을 건다."],
["S","친구가 싫어하는 일은 참고 맞춰 주는 편이다."],
["C","물건을 제자리에 두는 규칙을 스스로 정해서 지킨다."],
["D","놀이나 경기에서는 이기고 싶어서 끝까지 열심히 한다."],
["S","같은 짝과 오래 함께 공부하는 것이 편하다."],
["I","우리 반에서 재미있는 이야기로 친구들을 웃긴 적이 많다."],
["C","규칙이 왜 있는지 궁금해서 선생님이나 친구에게 물어본다."],
["D","친구가 놀이 규칙을 자꾸 바꾸면 '그건 안 된다'고 말한다."],
["S","내가 하고 싶은 것보다 친구가 하고 싶은 것을 먼저 골라 준다."],
["C","문제를 다 풀고 나서 틀린 곳이 없는지 다시 확인한다."],
["I","칭찬을 들으면 더 신나서 열심히 하게 된다."],
["D","무엇을 할지 정할 때 오래 고민하지 않고 빨리 정한다."],
["C","계획을 세우면 그 계획대로 하려고 애쓴다."],
["I","여러 친구와 어울려 노는 것이 한 명과 노는 것보다 좋다."],
["S","친구가 곤란할 때 말없이 옆에서 도와준다."],
["D","내가 하고 싶은 일이 있으면 친구에게 먼저 물어보지 않고 시작한다."],
["C","설명을 들을 때 '왜 그런지' 자꾸 생각해 본다."],
["D","발표할 때 앞에 나가서 말하는 것이 어렵지 않다."],
["S","화가 나도 소리를 지르지 않고 참는 편이다."],
["I","이야기할 때 손짓과 표정을 크게 써서 재미있게 말한다."],
["C","시험 전날에는 준비물과 공부한 것을 한 번 더 확인한다."],
["D","모둠에서 의견이 갈리면 내가 정하는 게 빨리 끝나서 좋다."],
["S","친구가 부탁하면 하기 싫어도 들어주는 편이다."],
["I","새로 나온 놀이나 게임이 있으면 먼저 해 보고 싶다."],
["C","친구가 숙제를 대충 해 오면 다시 하자고 말하는 편이다."],
["S","쉬는 시간에 조용히 책을 읽거나 만드는 활동이 좋다."],
["D","해야 할 일이 있으면 쉬지 않고 끝까지 해낸다."],
["I","우리 반 행사나 발표를 재미있게 꾸미는 것을 잘한다."],
["C","물건을 살 때 가격과 쓰임을 꼼꼼히 비교한다."],
["S","친구 사이에 다툼이 있으면 중간에서 말리는 편이다."],
["D","내 물건을 함부로 쓰는 친구에게 그 자리에서 이야기한다."],
["I","친구들 앞에서 노래하거나 춤추는 것이 즐겁다."],
["S","가족이나 선생님이 하라는 일은 말없이 잘 따른다."],
["C","정리 정돈이 안 되어 있으면 마음이 불편해서 정리한다."],
["D","친구보다 내가 하고 싶은 놀이를 먼저 하자고 말한다."],
["I","하고 싶은 것이 생기면 그날 바로 해 버린다."]
];
const PROFILE = [
  ['결단과 실행','목표 설정, 자기주장, 신속한 결정','결론과 선택지를 먼저 제시하기','속도를 높이다 다른 의견을 놓칠 수 있는지 점검하기','결정 전에 한 사람의 의견을 더 듣기','저는 이 방향을 제안합니다. 다른 의견도 듣고 싶습니다.'],
  ['표현과 연결','아이디어 공유, 관계 시작, 참여 촉진','대화의 목적을 알리고 생각을 나누기','대화가 실행 약속 없이 끝나는지 점검하기','대화 끝에 다음 행동과 기한을 정하기','좋은 생각입니다. 다음에 무엇을 하면 좋을까요?'],
  ['돌봄과 지속','꾸준한 협력, 안정적인 진행, 관계 조율','변경 사항을 미리 알리고 생각할 시간 주기','불편한 의견을 미루거나 부담을 혼자 지는지 점검하기','작은 요청이나 반대 의견을 한 문장으로 표현하기','함께하고 싶지만 이 부분은 조정이 필요합니다.'],
  ['분별과 정교함','근거 비교, 기준 확인, 오류 점검','기대 기준과 필요한 정보를 구체적으로 나누기','확인을 반복하다 실행이 늦어지는지 점검하기','필수 기준을 정하고 작은 실행부터 시작하기','필수 조건은 확인했습니다. 우선 작은 단계부터 해보겠습니다.']
];
const CHOICES = ['전혀 그렇지 않다','그렇지 않은 편이다','어느 쪽도 아니다','그런 편이다','매우 그렇다','판단하기 어렵다'];
const POLICY = 'FP-PILOT-2026-12-v1';
const WEB_TRACKS = ['초등 고학년','청소년','성인'];
/*
 * LEGACY_PARTS — 예전 링크·포스터로 들어온 응답도 저장되게 남겨 둡니다.
 *   · old4 : 범용 개편 1차의 4트랙(고등학생·청소년 / 대학생·청년 / 직장인·일반 성인 / 공동체·교회·단체)
 *   · church : 교회 워크숍 전용 소속 값(2부 찬양대 / 챔버 / 기타·스태프)
 */
const LEGACY_PARTS = ['고등학생 · 청소년','대학생 · 청년','직장인 · 일반 성인','공동체 · 교회 · 단체','2부 찬양대','챔버','기타·스태프'];
const TRACK_AUDIENCE = {
  '초등 고학년':'elementary', '청소년':'teen', '성인':'adult',
  /* 예전 4트랙 값 호환 */
  '고등학생 · 청소년':'teen', '대학생 · 청년':'youth', '직장인 · 일반 성인':'adult', '공동체 · 교회 · 단체':'group'
};
const SHEET_RESP = '응답';
const SHEET_HEAD = ['ID','제출','행사','버전','별칭','소속','대상','응답JSON','점수JSON','만료','동의버전','연구동의','연구철회코드'];

function items_(){return ITEM_DEF.map(([t,text],i)=>({t:TYPES.indexOf(t),id:t+String(i+1).padStart(2,'0'),text}));}
function itemsElem_(){return ITEM_DEF_ELEM.map(([t,text],i)=>({t:TYPES.indexOf(t),id:t+String(i+1).padStart(2,'0'),text}));}
/* 응답 길이로 문항 묶음을 고릅니다 — 40: 초등 고학년, 80: 청소년·성인 */
function setOf_(a){return Array.isArray(a)&&a.length===40?itemsElem_():items_();}
function score_(a){return scoreWith_(a,setOf_(a));}
/* 1~5점 합을 20문항 기준(20~100점)으로 환산. 0(판단하기 어렵다)은 그 유형 계산에서 제외 */
function scoreWith_(a,items){
  if(!Array.isArray(a)||a.length!==items.length||a.some(v=>!Number.isInteger(v)||v<0||v>5))throw Error('응답 형식 오류');
  const per=items.length/4;
  let sum=[0,0,0,0],n=[0,0,0,0];
  items.forEach((it,i)=>{if(a[i]>0){sum[it.t]+=a[i];n[it.t]++;}});
  let scores=sum.map((v,i)=>n[i]>0?Math.round(v/n[i]*20):null);
  let raw=sum.map((v,i)=>n[i]>0?v:null);
  let full=scores.every(v=>v!==null),max=full?Math.max(...scores):null;
  return {scores,raw,n,full,lead:full?TYPES.filter((t,i)=>scores[i]===max):[],
    flags:[n.some(v=>v<per)?'판단 보류 응답 있음':'',[1,2,3,4,5].some(v=>a.filter(x=>x===v).length>=Math.ceil(a.length*0.875))?'동일 선택 집중: 해석 참고':''].filter(Boolean)};
}

/* ───────────────────────── 설치 ───────────────────────── */
function setupSignature(){
  selfTest();
  let p = PropertiesService.getScriptProperties();
  if (p.getProperty('FP3_BOOK')) throw Error('이미 설치됨');
  let b = SpreadsheetApp.create('FuturePrep Signature Pilot 운영');
  let r = SpreadsheetApp.create('FuturePrep Signature Pilot 연구 — 접근 제한');
  p.setProperties({FP3_BOOK: b.getId(), FP3_RESEARCH: r.getId()});
  b.getSheets()[0].setName('행사설정').appendRow(['코드','제목','안내','대상 adult/youth','소속선택 | 구분','보유일수','문의','상태','이름필수','연구허용','연구보유일수','개인정보 검토완료']);
  b.getSheetByName('행사설정').appendRow(['GENERAL','나의 행동 프로파일','','adult','','90','','CLOSED','NO','NO',365,'NO']);
  b.insertSheet(SHEET_RESP).appendRow(SHEET_HEAD);
  r.getSheets()[0].setName('연구').appendRow(['철회코드','버전','대상','응답JSON','만료','동의버전']);
  ScriptApp.newTrigger('purgeExpired').timeBased().everyDays(1).create();
  Logger.log('운영 시트: ' + b.getUrl());
  Logger.log('연구 시트: ' + r.getUrl());
  Logger.log('웹 앱 배포 후 URL을 index.html 의 CONFIG.ENDPOINT 에 넣으세요.');
}

/* 웹앱(GitHub Pages) 전용 행사 행을 미리 만들고 싶을 때 한 번 실행 */
function setupWebEvent(){
  const key = 'FUTUREPREP-IPRES-CORE80';
  const b = book_();
  const sh = b.getSheetByName('행사설정');
  const v = sh.getDataRange().getDisplayValues();
  if (v.some(r => r[0] === key)) { Logger.log('이미 있음: ' + key); return; }
  sh.appendRow([key,'FuturePrep IPRES Behavioral Profile','','adult',WEB_TRACKS.join('|'),90,'futureprep.kr','OPEN','YES','YES',365,'YES']);
  Logger.log('행사 행 추가: ' + key);
}

function book_(){ return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('FP3_BOOK')); }
function research_(){ return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('FP3_RESEARCH')); }

function event_(key){
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(key)) throw Error('행사 코드 오류');
  let r = book_().getSheetByName('행사설정').getDataRange().getDisplayValues().slice(1).find(r => r[0] === key);
  if (!r || r[7] !== 'OPEN' || r[11] !== 'YES' || r[3] !== 'adult' || !r[6] || !Number.isInteger(+r[5]) || +r[5] < 1 || +r[5] > 90)
    throw Error('접수 준비 중이거나 종료된 검사입니다.');
  return {key, title: r[1], intro: r[2], audience: r[3], parts: r[4].split('|').filter(Boolean), days: +r[5], contact: r[6], nameRequired: r[8] === 'YES', research: r[9] === 'YES' && Number.isInteger(+r[10]) && +r[10] > 0 && +r[10] <= 1825, researchDays: +r[10], policy: POLICY};
}

/* ───────────────────────── HtmlService 버전(참고용, 그대로 유지) ───────────────────────── */
function doGet(e){
  if (!e || !e.parameter || !e.parameter.event) {
    return ContentService.createTextOutput('FuturePrep CORE 80 endpoint · POST only').setMimeType(ContentService.MimeType.TEXT);
  }
  let t = HtmlService.createTemplateFromFile('Index');
  t.key = String(e.parameter.event || 'GENERAL');
  return t.evaluate().setTitle('FuturePrep Behavioral Profile').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getAssessment(key){
  if (key === 'QA_DEMO') return {event:{key, title:"가상 응답 전용 테스트", intro:"실제 이름이나 소속을 입력하지 마세요. 응답은 저장되지 않습니다.", audience:"adult", parts:["가상 테스트"], days:0, contact:"저장하지 않는 테스트", nameRequired:false, research:false, researchDays:0, policy:POLICY}, version:VERSION, items:items_().map(x=>x.text), choices:CHOICES};
  return {event:event_(key), version:VERSION, items:items_().map(x=>x.text), choices:CHOICES};
}

function submitAssessment(p){
  if (p && p.key === 'QA_DEMO') { if (p.consent !== true || p.policy !== POLICY) throw Error("테스트 확인 필요"); return {x:score_(p.answers), profiles:PROFILE, withdraw:""}; }
  let e = event_(p.key), name = String(p.name||'').trim(), part = String(p.part||'').trim();
  if (p.consent !== true || p.policy !== POLICY || !/^[a-f0-9]{48}$/.test(p.id) || name.length > 80 || part.length > 80 || (e.nameRequired && !name) || (e.parts.length && !e.parts.includes(part))) throw Error('입력 내용을 확인해 주세요.');
  return save_({key:e.key, id:p.id, name, part, audience:e.audience, answers:p.answers, days:e.days, researchAllowed:e.research, research:p.research === true, withdrawPrefix:true, policy:p.policy});
}

/* ───────────────────────── GitHub Pages 웹앱용 JSON 엔드포인트 ───────────────────────── */
/**
 * POST 본문(JSON, text/plain):
 * { key, id, version, policy, name, track, org, part, consent, research, answers[80], scores, lead, submittedAt }
 *   track : 첫 화면에서 고른 대상(청소년 / 성인)
 *   org   : 소속·학교·단체명(선택)
 *   part  : 시트 '소속' 칸에 넣을 값 — track 과 org 를 ' · '로 이어 보냅니다(없으면 서버에서 합칩니다)
 * 응답: { ok:true, id, saved:true, duplicate:bool, scores, n, lead, withdraw }
 */
function doPost(e){
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw) throw Error('빈 요청');
    let p;
    try { p = JSON.parse(raw); } catch (err) { throw Error('JSON 형식 오류'); }

    const props = PropertiesService.getScriptProperties();
    if (String(props.getProperty('WEB_OPEN') || 'YES').toUpperCase() !== 'YES') throw Error('현재 접수가 닫혀 있습니다.');

    const key = String(p.key || 'BUNDANG-2026-12-27');
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(key)) throw Error('행사 코드 오류');
    if (p.policy !== POLICY) throw Error('검사 버전이 맞지 않습니다. 화면을 새로고침해 주세요.');
    if (p.consent !== true) throw Error('개인정보 수집·이용 동의가 필요합니다.');

    const name = String(p.name || '').trim();
    const track = String(p.track || '').trim();
    const org = String(p.org || '').trim();
    let part = String(p.part || '').trim();
    if (!part) part = [track, org].filter(Boolean).join(' · ');
    if (!name || name.length > 80) throw Error('이름을 확인해 주세요.');
    if (!part || part.length > 120) throw Error('소속을 확인해 주세요.');
    /* 예전 4트랙 링크는 track 에 트랙명이, part 에 '트랙명 · 소속' 이 들어옵니다 — 둘 다 확인합니다. */
    const isLegacy = LEGACY_PARTS.indexOf(part) >= 0 || LEGACY_PARTS.indexOf(track) >= 0;
    if (!isLegacy && WEB_TRACKS.indexOf(track) < 0 && WEB_TRACKS.indexOf(part) < 0)
      throw Error('대상 값이 올바르지 않습니다. 화면을 새로고침해 주세요.');
    /* 대상 구분: 새 2트랙 → 예전 4트랙 값 → 기본 adult 순으로 해석 */
    const audience = TRACK_AUDIENCE[track] || TRACK_AUDIENCE[part] || 'adult';

    const id = String(p.id || '');
    if (!/^[a-f0-9]{48}$/.test(id)) throw Error('응답 ID 오류');

    /* 문항 수와 대상이 맞는지 확인 — 초등 고학년 40문항, 청소년·성인 80문항 */
    const ans = p.answers;
    if (!Array.isArray(ans) || (ans.length !== 40 && ans.length !== 80)) throw Error('응답 문항 수 오류');
    if ((audience === 'elementary') !== (ans.length === 40)) throw Error('대상과 문항 수가 맞지 않습니다. 화면을 새로고침해 주세요.');

    /* 점수는 서버에서 다시 계산합니다(클라이언트 값은 신뢰하지 않음). */
    const x = score_(ans);
    const r = save_({
      key, id, name, part, audience, answers: ans,
      version: ans.length === 40 ? ELEM_VERSION : VERSION,
      days: Number(props.getProperty('WEB_DAYS') || 90),
      researchAllowed: String(props.getProperty('RESEARCH_ALLOWED') || 'YES').toUpperCase() === 'YES',
      research: p.research === true, withdrawPrefix: false, policy: p.policy
    });
    return json_({ok: true, id: 'FP3_' + id, saved: true, duplicate: r.duplicate, scores: x.scores, n: x.n, lead: x.lead, flags: x.flags, withdraw: r.withdraw});
  } catch (err) {
    return json_({ok: false, error: String(err && err.message || err)});
  }
}

function json_(obj){
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* 저장 공통 로직 — 중복 ID 는 기존 행을 돌려줍니다(재전송·새로고침 안전). */
function save_(o){
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const r = book_().getSheetByName(SHEET_RESP);
    const id = 'FP3_' + o.id;
    const hit = r.getRange(1, 1, Math.max(1, r.getLastRow()), 1).createTextFinder(id).matchEntireCell(true).findNext();
    if (hit) {
      const row = r.getRange(hit.getRow(), 1, 1, 13).getValues()[0];
      if (row[2] !== o.key) throw Error('응답 오류');
      return {duplicate: true, withdraw: row[12] || ''};
    }
    const opt = o.researchAllowed && o.research === true && !/^테스트/.test(o.name);
    const token = opt ? Utilities.getUuid() + Utilities.getUuid() : '';
    const now = new Date();
    const days = Math.min(Math.max(Number(o.days) || 90, 1), 90);
    r.appendRow([
      id, now, o.key, o.version || VERSION, "'" + o.name, "'" + o.part, o.audience,
      JSON.stringify(o.answers), JSON.stringify(score_(o.answers)),
      new Date(now.getTime() + days * 86400000), POLICY, opt ? 'YES' : 'NO', token
    ]);
    if (opt) {
      try {
        research_().getSheetByName('연구').appendRow([token, o.version || VERSION, o.audience, JSON.stringify(o.answers), new Date(now.getTime() + 365 * 86400000), POLICY]);
      } catch (err) {
        r.getRange(r.getLastRow(), 12, 1, 2).setValues([['NO','']]);
        return {duplicate: false, withdraw: ''};
      }
    }
    return {duplicate: false, withdraw: token};
  } finally {
    lock.releaseLock();
  }
}

/* 보관 기간이 지난 응답 삭제 — 매일 새벽 자동 실행 */
function purgeExpired(){
  let lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    [[book_().getSheetByName(SHEET_RESP), 9], [research_().getSheetByName('연구'), 4]].forEach(([r, k]) => {
      let v = r.getDataRange().getValues();
      for (let i = v.length - 1; i >= 1; i--) if (v[i][k] instanceof Date && v[i][k].getTime() <= Date.now()) r.deleteRow(i + 1);
    });
  } finally { lock.releaseLock(); }
}

/* 웹앱 POST 자체 점검 — 편집기에서 실행해 'PASS' 가 나오면 정상 */
function selfTestPost(){
  const answers = items_().map(x => x.t === 0 ? 5 : 1);
  const res = doPost({postData: {contents: JSON.stringify({
    key: 'SELFTEST', id: 'a'.repeat(48), version: VERSION, policy: POLICY,
    name: '테스트', track: '청소년', org: '테스트고', part: '청소년 · 테스트고',
    consent: true, research: false, answers
  })}});
  const out = JSON.parse(res.getContent());
  if (!out.ok) throw Error('POST 실패: ' + out.error);
  if (out.scores[0] !== 100) throw Error('채점 불일치: ' + JSON.stringify(out.scores));
  purgeTestRows_('FP3_' + 'a'.repeat(48));

  /* 초등 고학년 40문항 POST 점검 */
  const elemAnswers = itemsElem_().map(x => x.t === 3 ? 5 : 1);
  const res2 = doPost({postData: {contents: JSON.stringify({
    key: 'SELFTEST', id: 'b'.repeat(48), version: ELEM_VERSION, policy: POLICY,
    name: '초등테스트', track: '초등 고학년', org: '테스트초', part: '초등 고학년 · 테스트초',
    consent: true, research: false, answers: elemAnswers
  })}});
  const out2 = JSON.parse(res2.getContent());
  if (!out2.ok) throw Error('초등 POST 실패: ' + out2.error);
  if (out2.scores[3] !== 100 || out2.lead.length !== 1 || out2.lead[0] !== 'C') throw Error('초등 채점 불일치: ' + JSON.stringify(out2.scores));
  purgeTestRows_('FP3_' + 'b'.repeat(48));
  return 'PASS';
}

function purgeTestRows_(id){
  const r = book_().getSheetByName(SHEET_RESP);
  const hit = r.getRange(1, 1, Math.max(1, r.getLastRow()), 1).createTextFinder(id).matchEntireCell(true).findNext();
  if (hit) r.deleteRow(hit.getRow());
}

/* 설치 검증 — setupSignature 가 호출 */
function selfTest(){
  let eq = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw Error('검증 실패'); };
  eq(items_().length, 80);
  eq(new Set(items_().map(x => x.text)).size, 80);
  eq(TYPES.map(t => items_().filter(x => TYPES[x.t] === t).length), [20,20,20,20]);
  eq(score_(Array(80).fill(3)).scores, [60,60,60,60]);
  for (let t = 0; t < 4; t++) eq(score_(items_().map(x => x.t === t ? 5 : 1)).lead, [TYPES[t]]);
  eq(score_(items_().map(x => x.t === 0 ? 5 : 1)).scores[0], 100);
  eq(score_(Array(80).fill(0)).scores, [null,null,null,null]);
  /* 0(판단하기 어렵다) 1개는 그 유형에서 제외하고 20문항 기준으로 환산 */
  let one = items_().map(x => x.t === 0 ? 5 : 3); one[0] = 0;
  eq(score_(one).scores[0], Math.round(95 / 19 * 20));
  /* 초등 고학년 40문항 — D/I/S/C 각 10문항 */
  eq(itemsElem_().length, 40);
  eq(new Set(itemsElem_().map(x => x.text)).size, 40);
  eq(itemsElem_().some(x => items_().some(y => y.text === x.text)), false);
  eq(TYPES.map(t => itemsElem_().filter(x => TYPES[x.t] === t).length), [10,10,10,10]);
  eq(score_(Array(40).fill(3)).scores, [60,60,60,60]);
  for (let t = 0; t < 4; t++) eq(score_(itemsElem_().map(x => x.t === t ? 5 : 1)).lead, [TYPES[t]]);
  eq(score_(itemsElem_().map(x => x.t === 0 ? 5 : 1)).scores[0], 100);
  eq(score_(Array(40).fill(0)).scores, [null,null,null,null]);
  let e1 = itemsElem_().map(x => x.t === 1 ? 4 : 3); e1[1] = 0;
  eq(score_(e1).scores[1], Math.round(36 / 9 * 20));
  let threw = false; try { score_(Array(41).fill(3)); } catch (e) { threw = true; }
  eq(threw, true);
  return 'PASS';
}
