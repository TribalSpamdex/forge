const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dir=process.env.FORGE_EVIDENCE,results=[];
if(dir)fs.mkdirSync(dir,{recursive:true});
for(const file of fs.readdirSync(__dirname).filter(f=>f.endsWith('.test.cjs')).sort()){
 const run=spawnSync(process.execPath,[path.join(__dirname,file)],{cwd:root,encoding:'utf8'});
 const result={file,passed:run.status===0,exitCode:run.status,stdout:run.stdout,stderr:run.stderr};results.push(result);
 if(dir)fs.writeFileSync(path.join(dir,file+'.log'),run.stdout+run.stderr);
 console.log(`${result.passed?'PASS':'FAIL'} ${file}`);if(!result.passed){console.error(run.stderr||run.stdout);process.exitCode=1}
}
const report={timestamp:new Date().toISOString(),passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results};
if(dir)fs.writeFileSync(path.join(dir,'suite-results.json'),JSON.stringify(report,null,2));
console.log(`${report.passed}/${results.length} test files passed`);
