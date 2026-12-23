const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
$('#year') && ($('#year').textContent = new Date().getFullYear());

// Mobile navigation
$('#menuToggle')?.addEventListener('click', () => {
  const nav = $('#mainNav');
  const open = nav.classList.toggle('open');
  $('#menuToggle').setAttribute('aria-expanded', String(open));
});
$$('#mainNav a').forEach(link => link.addEventListener('click', () => {
  $('#mainNav')?.classList.remove('open');
  $('#menuToggle')?.setAttribute('aria-expanded','false');
}));

// Modal controls
$$('[data-open]').forEach(button => button.addEventListener('click', () => {
  const modal = document.getElementById(button.dataset.open);
  if (modal?.showModal) modal.showModal();
}));
$$('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$$('dialog').forEach(dialog => dialog.addEventListener('click', e => {
  if (e.target === dialog) dialog.close();
}));

// Emotion check-in: suggestions are educational prompts, not assessments.
const suggestions = {
  Happy: 'Notice what has helped you feel this way. You might enjoy the moment, write it down or share it with someone you trust.',
  Calm: 'If it feels useful, notice what is helping you feel settled and make space for more of it.',
  Anxious: 'Try naming the worry, noticing what is within your control and choosing one small next step. Consider talking with someone supportive.',
  Stressed: 'Pause for a moment. Break the next task into a smaller part, take a short rest and ask for help if the pressure feels too much.',
  Overwhelmed: 'Write down what is competing for your attention. Choose one manageable next step rather than trying to solve everything at once.',
  Sad: 'Be gentle with yourself. Consider connecting with someone you trust and keeping one simple, supportive routine.',
  Tired: 'Consider whether you need rest, water, food, a screen break or support. If tiredness continues or concerns you, speak with a health professional.',
  'Not sure': 'You do not have to name the feeling immediately. You could describe what you notice or talk it through with someone you trust.'
};
$$('.emotion-choice').forEach(button => button.addEventListener('click', () => {
  $$('.emotion-choice').forEach(b => b.classList.remove('selected'));
  button.classList.add('selected');
  const feeling = button.dataset.feeling;
  const result = $('#checkinResult');
  result.replaceChildren();
  const heading = document.createElement('strong');
  heading.textContent = `${feeling}: one possible next step`;
  const advice = document.createElement('p');
  advice.textContent = suggestions[feeling];
  const note = document.createElement('span');
  note.className = 'small-note';
  note.textContent = 'This is a general suggestion, not a diagnosis. Choose what feels appropriate for you.';
  result.append(heading, advice, note);
}));

// Emotion search
$('#emotionSearch')?.addEventListener('input', e => {
  const query = e.target.value.toLowerCase().trim();
  let count = 0;
  $$('.learn-card').forEach(card => {
    const match = (card.dataset.search + ' ' + card.innerText).toLowerCase().includes(query);
    card.hidden = !match;
    if (match) count++;
  });
  $('#noEmotionResults').hidden = count !== 0;
});

// Breathing guide. Gentle timing only; user can stop at any point.
let breathTimer = null, breathEnd = null, breathPhase = 0;
function stopBreathing(message='Exercise stopped. Take a moment before closing this window.') {
  clearTimeout(breathTimer); clearTimeout(breathEnd); breathTimer = breathEnd = null;
  $('#breathOrb')?.classList.remove('inhale','exhale');
  $('#breathInstruction').textContent = 'Paused';
  $('#breathStatus').textContent = message;
}
function runBreathPhase() {
  const inhale = breathPhase % 2 === 0;
  $('#breathInstruction').textContent = inhale ? 'Breathe in gently' : 'Breathe out gently';
  $('#breathOrb').classList.toggle('inhale', inhale);
  $('#breathOrb').classList.toggle('exhale', !inhale);
  breathPhase++;
  breathTimer = setTimeout(runBreathPhase, 4000);
}
$('#breathStart')?.addEventListener('click', () => {
  stopBreathing('Breathing guide is running. Stop whenever you want.');
  breathPhase = 0;
  const duration = Number($('#breathDuration').value) * 1000;
  $('#breathStatus').textContent = 'Follow only if comfortable. Keep breathing naturally.';
  runBreathPhase();
  breathEnd = setTimeout(() => stopBreathing('Finished. Return to your normal breathing and notice how you feel.'), duration);
});
$('#breathStop')?.addEventListener('click', () => stopBreathing());
$('#breathingModal')?.addEventListener('close', () => stopBreathing('You can return whenever you like.'));

// Local-only reflection journal
const JOURNAL_KEY = 'rohoSafiReflection_v1';
try {
  const saved = localStorage.getItem(JOURNAL_KEY);
  if (saved) $('#journalText').value = saved;
} catch { /* Storage may be disabled by browser settings. */ }
$('#saveJournal')?.addEventListener('click', () => {
  try {
    localStorage.setItem(JOURNAL_KEY, $('#journalText').value);
    $('#journalStatus').textContent = 'Saved in this browser on this device.';
  } catch {
    $('#journalStatus').textContent = 'Your browser did not allow local saving. You can keep your reflection unsaved or close the page.';
  }
});
$('#clearJournal')?.addEventListener('click', () => {
  try { localStorage.removeItem(JOURNAL_KEY); } catch {}
  $('#journalText').value = '';
  $('#journalStatus').textContent = 'The saved entry in this browser has been cleared.';
});

// Short knowledge quiz
const quiz = [
  {q:'What is a helpful first step when a task feels overwhelming?',a:['Try to do everything at once','Break it into one manageable next step','Keep the feeling secret'],correct:1,why:'Breaking a task down can make it easier to decide where to begin.'},
  {q:'Is every uncomfortable emotion a sign that something is wrong with you?',a:['Yes','No; emotions are normal human experiences','Only at school'],correct:1,why:'Emotions are part of being human. If they persist or disrupt daily life, support can help.'},
  {q:'Who could you approach if you need support?',a:['A trusted adult, counsellor or qualified professional','Nobody','Only an online chatbot'],correct:0,why:'A trusted person or qualified professional can offer real-world support.'},
  {q:'What should you do if someone is in immediate danger?',a:['Wait and see','Use a breathing app only','Contact local emergency services and tell a trusted person nearby'],correct:2,why:'A website cannot respond to emergencies. Get immediate local human help.'}
];
function renderQuiz() {
  $('#quizContent').innerHTML = quiz.map((item,i)=>`<fieldset class="quiz-question"><legend><b>${i+1}. ${item.q}</b></legend>${item.a.map((a,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${a}</label>`).join('')}</fieldset>`).join('') + '<button class="button button-primary" id="submitQuiz" type="button">Check answers</button><div id="quizResult" aria-live="polite"></div>';
  $('#submitQuiz').addEventListener('click',()=>{
    let score=0, answered=0;
    quiz.forEach((item,i)=>{const selected=$(`input[name="q${i}"]:checked`);if(selected){answered++;if(Number(selected.value)===item.correct)score++;}});
    if(answered<quiz.length){$('#quizResult').innerHTML='<p>Please answer all four questions first.</p>';return;}
    $('#quizResult').innerHTML=`<div class="quiz-result"><b>You got ${score} out of ${quiz.length} correct.</b><p>${quiz.map((q,i)=>`${i+1}. ${q.why}`).join('<br>')}</p></div>`;
  });
}
$('#quizModal')?.addEventListener('click', e=>{if(e.target.id==='quizModal'){}});
$$('[data-open="quizModal"]').forEach(b=>b.addEventListener('click',renderQuiz));

// Safe starter assistant: guided educational responses, no external AI call.
const safetyTerms = /\b(suicid|kill myself|end my life|hurt myself|self[- ]harm|can't keep myself safe|not safe|abuse|being hurt)\b/i;
function assistantReply(message) {
  if (safetyTerms.test(message)) return 'I’m sorry this is difficult. I’m not able to provide crisis support. Please tell a trusted adult or another safe person nearby now. If you or someone else may be in immediate danger, contact your local emergency number or go to the nearest emergency department. You can also look for a local helpline at https://findahelpline.com/. If the first person does not help, try another trusted adult or professional.';
  const m = message.toLowerCase();
  if (/exam|study|school|college|assignment|pressure|deadline/.test(m)) return 'Study pressure can feel intense. You could list what needs doing, choose one realistic priority, work in a short focused period, then take a break. It may also help to speak with a teacher, tutor or trusted person if expectations feel unmanageable. What is one small part you could start with?';
  if (/overwhelm|too much|can't cope|cannot cope/.test(m)) return 'When everything feels like too much, pause and make the next step smaller. Write down what is on your mind, identify what needs attention first and consider asking someone you trust to help you sort it out. You do not have to solve everything at once.';
  if (/anx|worr|nerv|panic|fear/.test(m)) return 'Worry and nervousness can happen in uncertain situations. If it feels comfortable, notice your feet on the floor and breathe naturally for a moment. Then name the specific concern and consider one practical step or a conversation with someone supportive. If these feelings are persistent or disrupt daily life, a qualified professional can help.';
  if (/sad|lonely|alone|friend|left out/.test(m)) return 'Feeling low or disconnected can be hard. You might reach out to someone you trust with a simple message such as “Could we talk for a few minutes?” A school or campus counsellor may also be able to help. You deserve support.';
  if (/help|talk|adult|counsell|counsel|support/.test(m)) return 'You could start with someone you trust: a parent or caregiver, teacher, school or campus counsellor, relative, coach or healthcare professional. You might say, “I have been finding things difficult and would like some help.” If the first person is not helpful, try another safe person.';
  if (/breath|calm|relax/.test(m)) return 'You can try the Breathing Space activity on this page, but only if it feels comfortable. Let your breathing stay gentle and natural. Stop if you feel dizzy or uncomfortable. A short walk, quiet break or talking to someone may suit you better.';
  return 'I can offer general information about study pressure, emotions, coping activities and finding support. Try asking a more specific question, such as “How can I break down a big assignment?” or “How can I ask a teacher for help?” I am an educational tool, not a counsellor or healthcare professional.';
}
function addMessage(text, role) {
  const bubble=document.createElement('div'); bubble.className=`chat-bubble ${role}`;
  const p=document.createElement('p'); p.textContent=text; bubble.appendChild(p);
  $('#chatMessages').appendChild(bubble); $('#chatMessages').scrollTop=$('#chatMessages').scrollHeight;
}
$('#chatForm')?.addEventListener('submit',e=>{
  e.preventDefault(); const input=$('#chatInput'); const message=input.value.trim(); if(!message)return;
  addMessage(message,'user'); input.value='';
  setTimeout(()=>addMessage(assistantReply(message),'bot'),250);
});
$$('.prompt-chip').forEach(button=>button.addEventListener('click',()=>{
  $('#chatInput').value=button.textContent; $('#chatForm').requestSubmit();
}));
