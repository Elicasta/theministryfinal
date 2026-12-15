// Layout policy is independent of viewport and artwork: 1600×900 design pixels.
export function wordLayout(slide){
 if(slide.kind==="scripture")return {columns:0,density:"reading",max:46,min:36};
 const count=slide.cards.length;
 if(count)return {columns:count===4?2:count===2?2:3, density:count>=5?"dense":count===4?"four":count===3?"three":"two",max:count>=5?40:count===4?44:count===3?45:48,min:30};
 if(slide.kind==="cover"||slide.kind==="closing")return {columns:0,density:"hero",max:49,min:36};
 if(slide.kind==="section")return {columns:0,density:"chapter",max:48,min:36};
 const chars=[...slide.body,slide.callout].join(" ").length;
 return {columns:0,density:chars>290?"dense":"standard",max:chars>290?39:44,min:30};
}
