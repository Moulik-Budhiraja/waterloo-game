// Keep the framework's single focus boundary and both lists in document order.
export const style=`
@property --workbench-space{syntax:"<length>";inherits:false;initial-value:0px}
:root{--workbench-space:calc(100dvw - max(12px,var(--left)) - max(12px,var(--right)))}
body:has(.workbench) [data-cut-preview]{display:none}
.workbench .ui-list{grid-template-columns:minmax(0,1fr)}
.workbench .ui-list>*{min-width:0;overflow-wrap:anywhere}
.workbench .ui-list :is(button,input){min-height:44px;max-width:100%;box-sizing:border-box}
.workbench>strong{overflow-wrap:anywhere;min-width:0}
.ui-menu.workbench{
 --w: min(390px,100% - max(12px,var(--left)) - max(12px,var(--right)));
 --h: calc(100dvh - max(12px,var(--top)) - max(12px,var(--bottom)));
 width:var(--w);height:var(--h);max-height:var(--h);display:grid;
 grid-template: auto minmax(0,1fr) / minmax(0,1fr) 44px;gap:8px;
 padding:16px;overflow:hidden;color:white;background:#172222f5
}
.workbench>strong{width:100%;align-self:center}
.workbench>button{grid-area:1/2;float:none;margin:0}
.workbench>p,.workbench>output:empty{display:none}
.workbench>.ui-list{grid-area:2/1/3/3;align-content:start;grid-auto-rows:max-content;max-height:none;overflow:auto;overscroll-behavior:contain;min-height:0;padding:0;scrollbar-width:thin}
.workbench .ui-list>*{text-align:left;margin:0;white-space:pre-line}
.workbench .ui-list button{padding:10px 12px}
.workbench .ui-list h3{font:700 calc(20px * var(--ui-text,1))/1.25 Inter,sans-serif}
.workbench .ui-list span{font:600 calc(14px * var(--ui-text,1))/1.36 Inter,sans-serif;color:#d5e1df}
.workbench [data-control^=section],.workbench [data-control=notice]{color:#ffcf36!important}
.workbench .ui-list [data-control=start]{background:#ffcf36;color:#192123;text-align:center;font-weight:700}
.workbench .ui-list [data-control=start]:disabled{background:#ffffff24;color:white}
.ui-ready .workbench .ui-list :is(.ui-selected,[data-control=start]):focus-visible{outline-color:#192123}
.workbench .ui-list [data-control^=slot]{background:#0c1616;border:1px solid #476361}
.workbench .ui-list [data-control^=slot].changed{border-color:#ffcf36}
.workbench .ui-list [data-control^=method].chosen{box-shadow:inset 5px 0 #ffcf36}
.workbench .ui-list [data-control=tools]{margin-top:8px;border-top:1px solid #ffffff35;padding-top:16px}
.workbench .ui-list [data-control=output]{border-top:1px solid #ffffff35;padding-top:12px}
.workbench .ui-list [data-control=estimate]{background:#254441;border-radius:8px;padding:12px;color:white}
.workbench .ui-list [data-control=search]{border:1px solid #72928c;user-select:text}
.workbench .ui-list [data-control=search]::placeholder{color:#d5e1df}
.workbench>.workbench-detail{display:none}
.workbench .ui-list aside{width:min(160px,100%);aspect-ratio:1;justify-self:center;border-radius:8px;background:#172222;box-shadow:inset 0 0 0 1px #476361}
.workbench aside canvas{width:100%;height:100%;transform:scaleY(-1)}
.workbench .workbench-sides{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.workbench .workbench-sides button{padding:4px;font-size:calc(14px * var(--ui-text,1))}
@media(max-width:203px){.workbench .workbench-sides{grid-template-columns:1fr}}
@media(min-width:820px){
 .ui-menu.workbench.pair{width:796px;grid-template-columns:306px 44px 390px;column-gap:8px;background:none;padding-right:0}
 .workbench.pair::before{content:"";position:absolute;inset:0 auto 0 0;width:390px;border-radius:14px;background:#172222f5;z-index:-1}
 .workbench.pair>.workbench-detail{display:grid;max-height:none;height:100%;grid-template-columns:minmax(0,1fr);grid-area:auto;background:#172222f5;border-radius:14px;box-sizing:border-box;padding:16px;position:absolute;inset:0 0 0 auto;width:390px}
}
`
