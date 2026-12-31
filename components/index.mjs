import {scope} from './runtime.mjs';
import {navigation} from './navigation.mjs';
import {cards} from './cards.mjs';
import {typography} from './typography.mjs';
import {interactions} from './interactions.mjs';
import {scroll} from './scroll.mjs';
import {backgrounds} from './backgrounds.mjs';
import {state} from './state.mjs';

const definitions=[...navigation,...cards,...typography,...interactions,...scroll,...backgrounds,...state];
/** Stable, import-safe component metadata. */
export const catalog=Object.freeze(definitions.map(({id,name,description,category})=>Object.freeze({id,name,description,category})));
export const categories=Object.freeze([...new Set(catalog.map(c=>c.category))]);
const byId=new Map(definitions.map(d=>[d.id,d]));

/**
 * Mount a component inside an existing DOM host. Custom text is escaped.
 * Returns an idempotent cleanup function. Call before removing the host or switching
 * options. React integrations do this automatically in an effect.
 * All controls emit a bubbling "motionforge:action" CustomEvent; pass onAction for
 * a callback instead. Components do not perform business logic or network requests.
 */
export function mountComponent(id, root, options={}) {
  const definition=byId.get(id);
  if(!definition) throw new RangeError(`Unknown MotionForge component: ${id}`);
  if(!root||root.nodeType!==1||!root.ownerDocument?.defaultView)throw new TypeError('A connected browser document element is required');
  if(!options||typeof options!=='object'||Array.isArray(options))throw new TypeError('Options must be an object');
  if(options.onAction!==undefined&&typeof options.onAction!=='function')throw new TypeError('onAction must be a function');
  const ctx=scope(root,id,options);
  try{
    definition.mount(ctx,options);
    return ctx.destroy;
  }catch(error){ctx.destroy();throw error;}
}
