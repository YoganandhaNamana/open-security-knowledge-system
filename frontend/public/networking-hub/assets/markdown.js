(function(){
  const esc=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function inline(s){
    let x=esc(s);
    x=x.replace(/`([^`]+)`/g,'<code>$1</code>');
    x=x.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/~~([^~]+)~~/g,'<del>$1</del>');
    x=x.replace(/\*([^*]+)\*/g,'<em>$1</em>');
    x=x.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,(m,label,url,title)=>{
      const ok=/^(https?:\/\/|mailto:|#)/i.test(url);
      return ok?`<a href="${esc(url)}"${/^https?:/i.test(url)?' target="_blank" rel="noopener noreferrer"':''}${title?` title="${esc(title)}"`:''}>${label}</a>`:label;
    });
    return x;
  }
  function render(md){
    const lines=String(md).replace(/\r/g,'').split('\n');let out='',para=[],list='',code=false,buf=[],table=[];
    const flushP=()=>{if(para.length){out+='<p>'+inline(para.join(' '))+'</p>';para=[];}};
    const flushL=()=>{if(list){out+=`</${list}>`;list='';}};
    const flushT=()=>{if(table.length){const rows=table.filter(x=>!/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(x));if(rows.length){out+='<div class="table-scroll"><table>';rows.forEach((r,i)=>{const cells=r.trim().replace(/^\|/,'').replace(/\|$/,'').split(/(?<!\\)\|/);out+='<tr>'+cells.map(c=>i===0?'<th>'+inline(c.trim())+'</th>':'<td>'+inline(c.trim())+'</td>').join('')+'</tr>';});out+='</table></div>';}table=[];}};
    for(let i=0;i<lines.length;i++){const l=lines[i];
      if(l.trim().startsWith('```')){flushP();flushL();flushT();if(!code){code=true;buf=[];}else{out+='<pre><code>'+esc(buf.join('\n'))+'</code></pre>';code=false;}continue;}
      if(code){buf.push(l);continue;}
      if(/^\s*\|.*\|\s*$/.test(l)){flushP();flushL();table.push(l);continue;}else flushT();
      if(!l.trim()){flushP();flushL();continue;}
      let m;
      if((m=l.match(/^(#{1,6})\s+(.+)$/))){flushP();flushL();const n=m[1].length;out+=`<h${n}>${inline(m[2])}</h${n}>`;continue;}
      if(/^\s*[-*_]{3,}\s*$/.test(l)){flushP();flushL();out+='<hr>';continue;}
      if((m=l.match(/^\s*>\s?(.*)$/))){flushP();flushL();out+='<blockquote>'+inline(m[1])+'</blockquote>';continue;}
      if((m=l.match(/^\s*[-*+]\s+(.+)$/))){flushP();if(list!=='ul'){flushL();list='ul';out+='<ul>';}out+='<li>'+inline(m[1])+'</li>';continue;}
      if((m=l.match(/^\s*\d+[.)]\s+(.+)$/))){flushP();if(list!=='ol'){flushL();list='ol';out+='<ol>';}out+='<li>'+inline(m[1])+'</li>';continue;}
      flushL();para.push(l.trim());
    }
    if(code)out+='<pre><code>'+esc(buf.join('\n'))+'</code></pre>';flushP();flushL();flushT();return out;
  }
  window.OSKSMarkdown={render};
})();
