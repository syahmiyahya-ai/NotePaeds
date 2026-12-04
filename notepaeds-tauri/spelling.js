const spellingFixes = new Map(Object.entries({
  vomtiing: 'vomiting', vomitting: 'vomiting', diarrhoae: 'diarrhoea',
  letharggy: 'lethargy', repiratory: 'respiratory', respirtory: 'respiratory',
  abdmonial: 'abdominal', abodmen: 'abdomen', hydratoin: 'hydration',
  detoriation: 'deterioration', saturaiton: 'saturation', toleratng: 'tolerating',
  normaly: 'normally', tugor: 'turgor', refered: 'referred', recieving: 'receiving'
}));
function spellingEdit(before) {
  const line = before.slice(before.lastIndexOf('\n') + 1);
  if (/^\s*(?:name|patient name|patient id|rn|mrn|wch|dob|age|sex|weight)\s*:/i.test(line)) return null;
  const match = /(?:^|\s)([a-z]+)$/i.exec(line);
  if (!match) return null;
  const word = match[1], replacement = spellingFixes.get(word.toLowerCase());
  if (!replacement || !/^(?:[a-z]+|[A-Z][a-z]+)$/.test(word)) return null;
  return {length:word.length,text:/^[A-Z]/.test(word)?replacement[0].toUpperCase()+replacement.slice(1):replacement};
}
const spellingToggle=document.createElement('button');
spellingToggle.className='menuitem';
let spellingEnabled=localStorage.getItem('notepaeds-spelling')!=='off';
function showSpellingSetting(){spellingToggle.textContent='Spelling autocorrect · '+(spellingEnabled?'On':'Off')}
spellingToggle.onclick=()=>{spellingEnabled=!spellingEnabled;localStorage.setItem('notepaeds-spelling',spellingEnabled?'on':'off');showSpellingSetting();closeMenus()};
showSpellingSetting();
$('#menu-edit').appendChild(spellingToggle);
inlineEditor.addEventListener('input',event=>{
  if(!spellingEnabled||event.isComposing||inlineComposing||inlineSession||inlineList)return;
  const newline=event.inputType==='insertLineBreak';
  if(!newline&&(event.inputType!=='insertText'||!/^([ .,!?;:])$/.test(event.data||'')))return;
  const caret=inlineEditor.selectionStart;
  if(caret!==inlineEditor.selectionEnd||caret<2)return;
  const end=caret-1, edit=spellingEdit(inlineEditor.value.slice(0,end));
  if(!edit)return;
  const start=end-edit.length;
  if((active().medicationAnchors||[]).some(a=>start<a.start+a.text.length&&end>a.start))return;
  replaceInline(inlineTarget(start,end),edit.text);
  inlineEditor.setSelectionRange(start+edit.text.length+1,start+edit.text.length+1);
  toast('Spelling corrected to '+edit.text+' · Ctrl+Z to undo');
});
// SymSpell symmetric delete lookup with a maximum edit distance of one.
function createSpellingIndex(words) {
  const vocabulary = new Set(words);
  const index = new Map();
  function deletes(word) {
    const keys = new Set([word]);
    for (let i = 0; i < word.length; i++) keys.add(word.slice(0, i) + word.slice(i + 1));
    return keys;
  }
  for (const word of vocabulary) {
    for (const key of deletes(word)) {
      if (!index.has(key)) index.set(key, new Set());
      index.get(key).add(word);
    }
  }
  function oneEdit(a, b) {
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
    if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  return word => {
    if (vocabulary.has(word) || word.length < 4 || word.length > 40) return [];
    const found = new Set();
    for (const key of deletes(word)) {
      for (const candidate of index.get(key) || []) {
        if (oneEdit(word, candidate)) found.add(candidate);
      }
    }
    return [...found].sort();
  };
}
const suggestSpelling = createSpellingIndex([...spellingFixes.values(), ...(
  'patient paediatric history symptoms fever cough congestion comfortable discomfort ' +
  'immunisation immunisations diarrhoea diarrhoeal examination diagnosis impression ' +
  'respiration respiratory distress tachypnoea tachycardia cyanosis recession ' +
  'retractions grunting wheezing crepitations auscultation bilateral peripheries ' +
  'perfusion mucosa hydration dehydrated dehydration abdomen abdominal tenderness ' +
  'distension appetite feeding tolerating activity saturation seizure seizures ' +
  'observations investigation investigations reassessment reassessed referred ' +
  'referral discharge discharged disposition caregiver persistent reduced lethargic ' +
  'development developmental neurological neurological deficit deterioration ' +
  'temperature vomiting pneumonia bronchiolitis bronchodilator constipation ' +
  'presentation presenting previous admission episodes documented condition ' +
  'comfortable breathing movement management monitoring improved improvement'
).split(/\s+/)]);

// Offer uncertain matches only on request. Keep all editor shortcuts available.
const spellingCheck = document.createElement('button');
spellingCheck.className = 'menuitem';
spellingCheck.textContent = 'Suggest spelling at cursor…';
spellingCheck.onmousedown = event => event.preventDefault();
spellingCheck.onclick = () => {
  closeMenus();
  const value = inlineEditor.value;
  const caret = inlineEditor.selectionStart;
  const start = caret - (value.slice(0, caret).match(/[A-Za-z]+$/)?.[0].length || 0);
  const end = caret + (value.slice(caret).match(/^[A-Za-z]+/)?.[0].length || 0);
  const word = value.slice(start, end);
  const line = value.slice(value.lastIndexOf('\n', start - 1) + 1, end);
  if (!/^(?:[a-z]+|[A-Z][a-z]+)$/.test(word) ||
      /^\s*(?:name|patient name|patient id|rn|mrn|wch|dob|age|sex|weight)\s*:/i.test(line) ||
      (active().medicationAnchors || []).some(a => start < a.start + a.text.length && end > a.start)) {
    toast('No spelling suggestion here');
    return;
  }
  const choices = suggestSpelling(word.toLowerCase());
  if (!choices.length) { toast('No close spelling match'); return; }
  const target = inlineTarget(start, end);
  const dialog = document.createElement('dialog');
  const heading = document.createElement('p');
  heading.textContent = 'Replace “' + word + '” with';
  dialog.append(heading);
  for (const choice of choices) {
    const button = document.createElement('button');
    const replacement = /^[A-Z]/.test(word) ? choice[0].toUpperCase() + choice.slice(1) : choice;
    button.textContent = replacement;
    button.onclick = () => {
      dialog.close();
      if (inlineEditor.value === value) replaceInline(target, replacement);
    };
    dialog.append(button);
  }
  const cancel = document.createElement('button');
  cancel.textContent = 'Cancel';
  cancel.onclick = () => dialog.close();
  dialog.append(cancel);
  dialog.onclose = () => { dialog.remove(); inlineEditor.focus(); };
  document.body.append(dialog);
  dialog.showModal();
};
$('#menu-edit').appendChild(spellingCheck);
