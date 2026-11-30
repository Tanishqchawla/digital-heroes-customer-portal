export const customer={name:"Alex Morgan",email:"alex.morgan@email.com",phone:"+91 98765 43210",initials:"AM"};
export const orders=[
{id:"DH-2026-1048",title:"Premium Business Cards",date:"28 Nov 2026",status:"In Production",amount:"₹2,450",items:2,delivery:"05 Dec 2026"},
{id:"DH-2026-1032",title:"Matte Vinyl Stickers",date:"21 Nov 2026",status:"Proof Approval",amount:"₹1,280",items:4,delivery:"02 Dec 2026"},
{id:"DH-2026-0981",title:"A5 Event Flyers",date:"12 Nov 2026",status:"Delivered",amount:"₹3,600",items:1,delivery:"20 Nov 2026"},
{id:"DH-2026-0954",title:"Branded Packaging Sleeves",date:"05 Nov 2026",status:"Delivered",amount:"₹5,200",items:3,delivery:"14 Nov 2026"}];
export const designs=[
{id:"DS-2048",name:"Autumn Brand Kit",type:"Brand artwork",updated:"29 Nov 2026",status:"Ready"},
{id:"DS-2032",name:"Business Card — Front & Back",type:"Print-ready artwork",updated:"26 Nov 2026",status:"In Review"},
{id:"DS-1988",name:"Event Campaign Flyers",type:"Flyer artwork",updated:"17 Nov 2026",status:"Approved"}];
export const proofs=[
{id:"PF-7741",order:"DH-2026-1032",name:"Matte Vinyl Stickers — Proof v2",status:"Awaiting your approval",updated:"29 Nov 2026"},
{id:"PF-7698",order:"DH-2026-1048",name:"Premium Business Cards — Proof v1",status:"Approved",updated:"28 Nov 2026"}];
export const payments=[
{id:"PAY-88102",order:"DH-2026-1048",date:"28 Nov 2026",method:"UPI",amount:"₹2,450",status:"Paid"},
{id:"PAY-87911",order:"DH-2026-1032",date:"21 Nov 2026",method:"Card",amount:"₹1,280",status:"Paid"},
{id:"PAY-87200",order:"DH-2026-0981",date:"12 Nov 2026",method:"Net Banking",amount:"₹3,600",status:"Paid"}];
export const initialAddresses=[
{id:1,label:"Home",name:"Alex Morgan",line1:"B-204, Green Park Extension",line2:"New Delhi, Delhi 110016",phone:"+91 98765 43210",isDefault:true},
{id:2,label:"Office",name:"Alex Morgan",line1:"4th Floor, Business Tower",line2:"Connaught Place, New Delhi 110001",phone:"+91 98765 43210",isDefault:false}];
