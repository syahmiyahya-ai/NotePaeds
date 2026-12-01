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
