async page=>{
 await page.goto('http://127.0.0.1:9211/qa');await page.waitForFunction(()=>window.qa);
 const checks=[],ok=(v,m)=>{if(!v)throw Error(m);checks.push(m)};
 await page.locator('#editor').fill('SYNTHETIC note unchanged');
 await page.locator('[data-menu=tools]').click();await page.locator('[data-tools-group=coding]').click();await page.getByRole('menuitem',{name:'AI connection',exact:true}).click();
 ok((await page.locator('#dialogBody').innerText()).includes('Google AI Studio'),'Google setup explained');
 ok(await page.locator('#savedApiKey').getAttribute('type')==='password','key entry masked');
 ok(!(await page.locator('#savedApiKey').inputValue()),'no stored key exposed');await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.locator('#aiIcdButton').count().then(async n=>{if(n)await page.locator('#aiIcdButton').click();else await page.getByRole('button',{name:'AI ICD-10',exact:true}).click()});
 ok((await page.locator('#dialogBody').innerText()).includes('Google Gemini'),'ICD consent names Google');ok(!(await page.locator('#aiIcdConsent').isChecked()),'consent starts unchecked');
 ok(await page.locator('#editor').inputValue()==='SYNTHETIC note unchanged','note preserved');
 return {passed:checks.length,checks};
}
