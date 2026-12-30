"use client";
import {useEffect} from 'react';
export default function Fx(){useEffect(()=>{
 const mv=(e:MouseEvent)=>{document.querySelectorAll<HTMLElement>('.g,.gl,.panel').forEach(el=>{const r=el.getBoundingClientRect();if(e.clientY<r.top-300||e.clientY>r.bottom+300)return;el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')})};
 window.addEventListener('mousemove',mv);return()=>window.removeEventListener('mousemove',mv)},[]);return null}
