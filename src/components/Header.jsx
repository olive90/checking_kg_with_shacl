import { examples } from '../examples'

export default function Header({
  onLoadExample, onLoadKgShapes, onValidate, onShare, onExport, onUpload,
  live, setLive, rdfs, setRdfs
}) {
  return (
    <header>
      <select onChange={(e) => onLoadExample(e.target.value)} defaultValue="">
        <option value="" disabled>Load example…</option>
        {Object.keys(examples).map((k) => <option key={k}>{k}</option>)}
      </select>
      <button onClick={onLoadKgShapes}>Load KG shapes</button>
      <button onClick={onValidate}>Validate ▶</button>
      <label><input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} /> Live</label>
      <label><input type="checkbox" checked={rdfs} onChange={(e) => setRdfs(e.target.checked)} /> RDFS inference</label>
      <button onClick={onShare}>Share link</button>
      <button onClick={onExport}>Export JSON</button>
      <label className="btn">
        Shapes file
        <input type="file" accept=".ttl,.n3" hidden onChange={(e) => onUpload(e, 'shapes')} />
      </label>
      <label className="btn">
        Data file
        <input type="file" accept=".ttl,.nt,.n3,.trig,.nq" hidden onChange={(e) => onUpload(e, 'data')} />
      </label>
    </header>
  )
}





//old code

// import { examples } from '../examples'

// export default function Header({ onLoadExample, onValidate, onShare, onExport, onUpload, live, setLive }) {
//   return (
//     <header>
//       <select onChange={(e) => onLoadExample(e.target.value)} defaultValue="">
//         <option value="" disabled>Load example…</option>
//         {Object.keys(examples).map((k) => <option key={k}>{k}</option>)}
//       </select>
//       <button onClick={onValidate}>Validate ▶</button>
//       <label><input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} /> Live</label>
//       <button onClick={onShare}>Share link</button>
//       <button onClick={onExport}>Export JSON</button>
//       <label className="btn">
//         Shapes file
//         <input type="file" accept=".ttl,.n3" hidden onChange={(e) => onUpload(e, 'shapes')} />
//       </label>
//       <label className="btn">
//         Data file
//         <input type="file" accept=".ttl,.nt,.n3,.trig,.nq" hidden onChange={(e) => onUpload(e, 'data')} />
//       </label>
//     </header>
//   )
// }