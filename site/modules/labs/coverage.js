// Do not pretend dictionary extraction covers the whole recording.
export function labCoverage(rows,candidates){return rows.map((r,i)=>{const count=candidates.filter(c=>c.sourceIndex===i).length;return {index:i,startSeconds:r.startSeconds,endSeconds:r.endSeconds,text:r.text,alternate:r.review?.alternate??null,count,needsReview:!count||candidates.some(c=>c.sourceIndex===i&&c.flags.length>0)};});}
