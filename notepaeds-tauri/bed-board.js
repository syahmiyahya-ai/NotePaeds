const boardApi='https://ed-bed-board.syahmiyahya.chatgpt.site/api/notepaeds';
async function saveFictionalBoardNote(){
  closeMenus();
  const patientId=active().id, note=active().text;
  if(!note.trim())return toast('This note is empty.');
  openDialog('Save fictional note to ED Bed Board','<p>This entire note will be public. Select the matching fictional patient.</p><label>Board patient <select id="boardPatient" class="select"><option value="">Loading…</option></select></label><label><input type="checkbox" id="boardFiction"> This entire note is fictional.</label><pre class="preview" id="boardPreview"></pre><div role="status" id="boardMessage"></div>',[{label:'Cancel'},{label:'Save whole note',primary:true,close:false,fn:submit}]);
  const select=$('#boardPatient'),confirm=$('#boardFiction'),message=$('#boardMessage'),button=$('#dialogFoot .primary');
  $('#boardPreview').textContent=note;
  let rows=[],busy=false;
  function refresh(){button.disabled=busy||!confirm.checked||select.value===''}
  select.onchange=confirm.onchange=refresh;refresh();
  try{
    const response=await fetch(boardApi,{cache:'no-store',credentials:'omit'});
    if(!response.ok)throw Error();
    rows=await response.json();
    select.replaceChildren(new Option('Select patient',''));
    rows.forEach((row,index)=>select.add(new Option([row.location,row.name,row.rn].filter(Boolean).join(' · '),String(index))));
    if(!rows.length)message.textContent='No patients on the board.';
  }catch{message.textContent='Could not load ED Bed Board. Your local note is available.'}
  async function submit(){
    if(busy||!confirm.checked||select.value==='')return;
    if(active().id!==patientId||active().text!==note){message.textContent='Patient or note changed. Reopen to save.';return}
    const {id,location,revision}=rows[Number(select.value)];
    busy=true;refresh();message.textContent='Saving…';
    try{
      const response=await fetch(boardApi,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,location,revision,note,fictional:true})});
      const result=await response.json();
      if(!response.ok||!result.saved)throw Error(result.error||'Save failed.');
      if(button.isConnected)closeDialog();toast('Full fictional note saved to '+location+'.');
    }catch(error){message.textContent=String(error.message||error);busy=false;refresh()}
  }
}
const boardSaveButton=document.createElement('button');
boardSaveButton.className='menuitem';
boardSaveButton.textContent='Save fictional note to ED Bed Board…';
boardSaveButton.onclick=saveFictionalBoardNote;
$('#menu-file').appendChild(boardSaveButton);
