'use client';
import {createElement, useEffect, useRef} from 'react';
import {mountComponent} from './index.mjs';

const EMPTY_OPTIONS=Object.freeze({});
/**
 * Client wrapper compatible with React and Next.js App Router.
 * Memoize options when preserving internal component state across parent renders.
 * The server renders only the host; the client mounts the DOM implementation.
 */
export function MotionForgeComponent({id, options=EMPTY_OPTIONS, className, ...hostProps}) {
  const ref=useRef(null);
  useEffect(()=>{
    if(!ref.current)return undefined;
    return mountComponent(id,ref.current,options);
  },[id,options]);
  return createElement('div',{...hostProps,className,ref});
}
