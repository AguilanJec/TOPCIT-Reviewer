import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, GitBranch, X, RotateCcw, MoveUpRight } from 'lucide-react';
import { describeEdge, shuffled } from './grading.js';

const cardinalities = ['None', '1 → 1', '1 → 0..1', '1 → 0..*', '1 → 1..*', '0..* → 1', '1..* → 1', '0..* → 0..*'];
const points = [[110,62],[410,62],[110,190],[410,190],[260,126]];
const nodePosition = ([x,y]) => ({ left: (x / 520 * 100) + '%', top: (y / 252 * 100) + '%' });

export function Diagram({ question, value, onChange }) {
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [label, setLabel] = useState('');
  const [cardinality, setCardinality] = useState('None');
  const [announcement, setAnnouncement] = useState('');
  const [position, setPosition] = useState(null);
  const [boardWidth, setBoardWidth] = useState(520);
  const pointer = useRef(null);
  const board = useRef(null);
  const labelControl = useRef(null);
  const arrangement = shuffled(question.nodes.map((_, index) => index), question.id + ' nodes');
  const labelOptions = shuffled(question.edges.map(edge => edge.label), question.id + ' labels');
  const usesCardinality = question.edges.some(edge => edge.cardinality !== 'None');
  const nodePoint = index => points[arrangement.indexOf(index)];

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setBoardWidth(entry.contentRect.width || 520));
    observer.observe(board.current);
    return () => observer.disconnect();
  }, []);

  function select(index, keyboard = false) {
    if (from === null || from === index || to !== null) {
      setFrom(from === index && to === null ? null : index);
      setTo(null);
      setAnnouncement('Select a destination for ' + question.nodes[index] + '.');
    } else {
      chooseDestination(from, index, keyboard);
    }
  }

  function chooseDestination(start, end, keyboard = false) {
    setFrom(start);
    setTo(end);
    setAnnouncement(question.nodes[start] + ' to ' + question.nodes[end] + ' selected. Choose a relationship.');
    if (keyboard) labelControl.current?.focus({ preventScroll: true });
  }

  function startDrag(event, index) {
    if (event.button !== 0) return;
    pointer.current = { id: event.pointerId, index, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function drag(event) {
    const current = pointer.current;
    if (current?.id !== event.pointerId) return;
    if (Math.hypot(current.x - event.clientX, current.y - event.clientY) <= 7 && !current.moved) return;
    current.moved = true;
    const bounds = board.current.getBoundingClientRect();
    setPosition({ index: current.index, x: (event.clientX - bounds.left) * 520 / bounds.width, y: (event.clientY - bounds.top) * 252 / bounds.height });
  }

  function endDrag(event) {
    const current = pointer.current;
    if (current?.id !== event.pointerId) return;
    pointer.current = null;
    setPosition(null);
    if (!current.moved) {
      select(current.index);
      return;
    }
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-diagram-node]');
    const targetIndex = target ? Number(target.dataset.diagramNode) : null;
    if (targetIndex !== null && targetIndex !== current.index) {
      chooseDestination(current.index, targetIndex);
    } else {
      setFrom(current.index);
      setTo(null);
      setAnnouncement('Select another node to connect from ' + question.nodes[current.index] + '.');
    }
  }

  function addEdge(event) {
    event.preventDefault();
    if (from === null || to === null || !label) return;
    const edge = { from, to, label, cardinality };
    onChange([...value, edge]);
    setAnnouncement('Added ' + describeEdge(edge, question) + '.');
    setFrom(null);
    setTo(null);
    setLabel('');
    setCardinality('None');
    board.current?.querySelector('[data-diagram-node]')?.focus({ preventScroll: true });
  }

  function edgePath(edge) {
    const [x1,y1] = nodePoint(edge.from);
    const [x2,y2] = nodePoint(edge.to);
    const x = x2 - x1, y = y2 - y1;
    const halfWidth = Math.min(91, 90 * 520 / boardWidth);
    const start = Math.min(x ? halfWidth / Math.abs(x) : Infinity, y ? 21 / Math.abs(y) : Infinity);
    const end = Math.min(x ? (halfWidth + 3) / Math.abs(x) : Infinity, y ? 24 / Math.abs(y) : Infinity);
    const length = Math.hypot(x, y);
    const double = value.some(item => item.from === edge.to && item.to === edge.from);
    const curve = double ? 25 : 0;
    return 'M ' + (x1 + x * start) + ',' + (y1 + y * start) + ' Q ' +
      ((x1 + x2) / 2 - y / length * curve) + ',' + ((y1 + y2) / 2 + x / length * curve) + ' ' +
      (x2 - x * end) + ',' + (y2 - y * end);
  }

  return <section className="diagram-workspace" aria-label="Diagram editor">
    <div className="editor-heading"><span><GitBranch size={16} /> Diagram workspace</span><button className="plain-button" type="button" onClick={() => { onChange(question.initial); setFrom(null); setTo(null); setAnnouncement('Diagram reset.'); }}><RotateCcw size={14} /> Reset</button></div>
    <p className="editor-tip">Drag from one node to another, or select the source and destination in order. Use Escape to clear a selection.</p>
    <div className="diagram-board" ref={board} onKeyDown={event => {
      if (event.key === 'Escape') { setFrom(null); setTo(null); setAnnouncement('Selection cleared.'); }
    }}>
      <svg className="diagram-wires" viewBox="0 0 520 252" preserveAspectRatio="none" aria-hidden="true">
        <defs><marker id="diagram-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M 0 0 L 8 4 L 0 8 z" fill="currentColor" /></marker></defs>
        {value.map((edge, index) => <path key={index} d={edgePath(edge)} markerEnd="url(#diagram-arrow)" />)}
        {position && <line x1={nodePoint(position.index)[0]} y1={nodePoint(position.index)[1]} x2={position.x} y2={position.y} className="wire-preview" />}
      </svg>
      {question.nodes.map((node, index) => <button key={node} type="button" data-diagram-node={index}
        className={'diagram-node' + (from === index || to === index ? ' selected' : '')}
        style={nodePosition(nodePoint(index))}
        aria-pressed={from === index || to === index}
        onPointerDown={event => startDrag(event, index)}
        onPointerMove={drag} onPointerUp={endDrag}
        onPointerCancel={() => { pointer.current = null; setPosition(null); }}
        onClick={event => { if (event.detail === 0) select(index, true); }}>
        <span className="node-icon"><MoveUpRight size={14} /></span>{node}
      </button>)}
    </div>
    <form className="connection-form" onSubmit={addEdge}>
      <div className="connection-endpoints">{from === null ? 'Source' : question.nodes[from]} <ArrowRight size={14} /> {to === null ? 'Destination' : question.nodes[to]}</div>
      <label>Relationship<select ref={labelControl} value={label} onChange={event => setLabel(event.target.value)}><option value="">Choose a relationship</option>{labelOptions.map(option => <option key={option}>{option}</option>)}</select></label>
      {usesCardinality && <label>Cardinality<select value={cardinality} onChange={event => setCardinality(event.target.value)}>{cardinalities.map(option => <option key={option}>{option}</option>)}</select></label>}
      <button type="submit" className="button secondary" disabled={from === null || to === null || !label}
        onPointerUp={event => { if (event.pointerType === 'touch') addEdge(event); }}>Add connection</button>
    </form>
    <ul className="connections" aria-label="Current connections">
      {value.map((edge, index) => <li key={index}><span>{describeEdge(edge, question)}</span>
        <button type="button" className="icon-button" aria-label={'Remove ' + describeEdge(edge, question)} onClick={() => {
          onChange(value.filter((_, i) => index !== i));
          setAnnouncement('Connection removed.');
        }}><X size={16} /></button></li>)}
    </ul>
    <p className="sr-only" aria-live="polite">{announcement}</p>
  </section>;
}
