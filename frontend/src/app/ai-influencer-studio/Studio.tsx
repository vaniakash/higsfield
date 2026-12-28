"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  ReactFlow, Background, Handle, Position, useNodesState, useEdgesState, useReactFlow, useNodesInitialized,
  ReactFlowProvider, useViewport, type Node, type Edge, type Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Aperture, ArrowUpRight, Box, ChevronDown, CircleHelp, Download, Expand, Focus,
  GripHorizontal, Hand, History, ImageIcon, LayoutGrid, LoaderCircle, Minus, MousePointer2,
  Play, Plus, ScanFace, Sparkles, TextAlignStart, Upload, X, Zap,
} from "lucide-react";
import styles from "./studio.module.css";

const start = [
  { id: "face", position: { x: 0, y: 0 } },
  { id: "scene", position: { x: 0, y: 330 } },
  { id: "engine", position: { x: 435, y: 111 } },
  { id: "output", position: { x: 865, y: 7 } },
];
const initialNodes: Node[] = start.map(n => ({ ...n, type: "studio", data: {}, deletable: false }));
const wires: Edge[] = ["face", "scene", "engine"].map(source => ({
  id: source, source, target: source === "engine" ? "output" : "engine", targetHandle: source,
  style: { stroke: source === "scene" ? "#59d4c4" : "#a585ff", strokeWidth: 2.5 },
}));
const samples = ["/avatar/sofiab.webp", "/sofia/sofia.webp", "/sofia/sofiiiia.webp"];
const example = "/sofia/sofiaaa.webp";
const defaultPrompt = "Candid portrait at a Paris café, wearing an oversized blue shirt. Warm afternoon sunlight, soft film grain, shot on 35mm.";
const ratios = ["4:5", "1:1", "9:16", "16:9"];
type Job = { name: string; id: string; status: string };
type Avatar = { clientId: string; name: string; baseImage: string; approvedViews?: string[] };
type Panel = "identity" | "train" | "history" | "help" | "preview" | "run" | null;

function StudioNode({ data }: { data: { content?: ReactNode } }) {
  return data.content;
}
const nodeTypes = { studio: StudioNode };

function Heading({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return <div className={styles.heading}><i>{icon}</i>{title}<span />{children}<GripHorizontal size={17} color="#777784" /></div>;
}

async function compress(file: Blob) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1024 / Math.max(image.width, image.height));
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  if (Math.min(canvas.width, canvas.height) < 256) {
    image.close();
    throw new Error("Use photos at least 256 pixels across after resizing.");
  }
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error("Could not read that photo.")), "image/jpeg", 0.88
  ));
}

function Canvas() {
  const { status, data: session } = useSession();
  const flow = useReactFlow();
  const { zoom } = useViewport();
  const initialized = useNodesInitialized();
  const firstView = useRef(true);
  useEffect(() => {
    if (!initialized || !firstView.current) return;
    firstView.current = false;
    if (window.innerWidth < 821) {
      void flow.fitView({ nodes: [{ id: "face" }, { id: "scene" }], padding: { x: 20, y: 95 }, maxZoom: 1.1 });
    }
  }, [initialized, flow]);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(wires);
  const [hand, setHand] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [ratio, setRatio] = useState("4:5");
  const [refs, setRefs] = useState(samples);
  const [avatar, setAvatar] = useState<Avatar>();
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [adapter, setAdapter] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [admin, setAdmin] = useState(false);
  const [history, setHistory] = useState<{cloudinaryUrl:string;prompt:string}[]>([]);
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [trainingName, setTrainingName] = useState("");
  const [credits, setCredits] = useState<number>();
  const sending = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const uploads = useRef(new Set<string>());
  const training = jobs.some(j => j.status === "training");
  const current = jobs.find(j => j.id === adapter);
  const identity = current?.name ?? avatar?.name ?? (refs[0] === samples[0] ? "Sofia" : "Custom portrait");
  const connected = (id: string) => edges.some(e => e.source === id);
  const hasFace = connected("face") && Boolean(adapter || refs.length);
  const image = output || example;
  const model = hasFace && adapter ? "FLUX LoRA" : "FLUX 3.1";
  const login = "/login?callbackUrl=%2Fai-influencer-studio";

  function open(next: Panel) {
    setError("");
    setPanel(next);
    if (next) dialog.current?.showModal();
    else dialog.current?.close();
  }

  async function loadJobs() {
    const response = await fetch("/api/studio-training");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    setAdmin(data.admin);
    setJobs(data.jobs);
  }

  useEffect(() => {
    const urls = uploads.current;
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, []);

  useEffect(() => {
    if (!session?.user?.email) return;
    const controller = new AbortController();
    const read = async (path: string) => {
      const res = await fetch(path, { signal: controller.signal });
      if (!res.ok) throw new Error();
      return res.json();
    };
    const failed = () => { if (!controller.signal.aborted) setError("Some account data could not load. Refresh to try again."); };
    read("/api/user/avatars").then(data => setAvatars(data.avatars)).catch(failed);
    read("/api/user/credits").then(data => setCredits(data.credits)).catch(failed);
    read("/api/influencer-gallery").then(data => setHistory(data.images)).catch(failed);
    read("/api/studio-training").then(data => { setJobs(data.jobs); setAdmin(data.admin); }).catch(failed);
    return () => controller.abort();
  }, [session?.user?.email]);

  useEffect(() => {
    if (!training) return;
    const timer = setInterval(() => loadJobs().catch(err => setError(err.message)), 15000);
    return () => clearInterval(timer);
  }, [training]);

  function connect(connection: Connection) {
    const wire = wires.find(w => w.source === connection.source && w.target === connection.target && w.targetHandle === connection.targetHandle);
    if (wire) setEdges(prev => [...prev.filter(e => e.source !== wire.source), wire]);
  }

  async function download() {
    try {
      const response = await fetch(image);
      if (!response.ok) throw new Error();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await response.blob());
      link.download = image === example ? "sofia.webp" : "portrait.jpg";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    } catch {
      setError("Could not download this image. Open the preview to save it.");
    }
  }

  function choose(urls: string[], saved?: Avatar, job = "") {
    setRefs(urls);
    setAvatar(saved);
    setAdapter(job);
    setEdges(prev => [...prev.filter(e => e.source !== "face"), wires[0]]);
    open(null);
  }

  function upload(files: FileList | null) {
    if (!files?.length) return;
    if (files.length > 3) return setError("Choose one to three portraits of the same person.");
    const urls = Array.from(files, file => {
      const url = URL.createObjectURL(file);
      uploads.current.add(url);
      return url;
    });
    choose(urls);
  }

  async function submit(kind: "train" | "run") {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      if (kind === "train") {
        form.set("name", trainingName.trim());
        form.set("confirm", "train-1000");
        for (const file of photos) form.append("photos", await compress(file), "photo.jpg");
        if (form.getAll("photos").reduce((n, file) => n + (file instanceof File ? file.size : 0), 0) > 4000000) {
          throw new Error("Training photos exceed 4 MB after resizing. Choose fewer images.");
        }
      } else {
        form.set("studio", "canvas");
        form.set("prompt", prompt.trim());
        form.set("ratio", ratio);
        form.set("mode", hasFace && !adapter ? "multiref" : "text2img");
        if (hasFace && adapter) form.set("adapter", adapter);
        else if (hasFace && avatar) form.set("avatarId", avatar.clientId);
        else if (hasFace) {
          for (const [i, url] of refs.entries()) {
            const source = await fetch(url);
            if (!source.ok) throw new Error("A portrait could not be loaded.");
            form.append(i ? "angle" : "ref1", await compress(await source.blob()), "portrait.jpg");
          }
        }
      }
      const response = await fetch(kind === "train" ? "/api/studio-training" : "/api/influencer-generate", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed. Check history before retrying.");
      if (kind === "train") {
        setJobs(prev => [{ name: trainingName, status: "training", id: data.id }, ...prev]);
        setTrainingName("");
        setPhotos([]);
        open("identity");
      } else {
        setOutput(data.image);
        if (window.innerWidth < 821) void focusGroup(["output"]);
        setHistory(prev => [{ cloudinaryUrl: data.image, prompt }, ...prev]);
        setCredits(n => n === undefined ? n : n - 5);
        open(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed. Check history before retrying.");
    } finally {
      setBusy(false);
      sending.current = false;
    }
  }

  const problem = !connected("scene") || !connected("engine") ? "Connect the prompt, generator and output."
    : !prompt.trim() ? "Enter a scene prompt." : connected("face") && !hasFace ? "Choose a portrait or disconnect Identity." : "";
  const run = () => open("run");
  const parts: Record<string, ReactNode> = {
    face: <section className={styles.card}>
      <Heading title="Identity" icon={<ScanFace />}><button className="nodrag" onClick={() => open("identity")}>Change</button></Heading>
      <div className={styles.body}>
        <button className={styles.portraits + " nodrag"} onClick={() => open("identity")}>
          {adapter ? <Box size={48} /> : refs.map(url => <img src={url} key={url} alt="Identity reference" />)}
        </button>
        <div className={styles.row}><strong>{identity}</strong><small>{adapter ? "Trained LoRA" : refs.length + " reference" + (refs.length === 1 ? "" : "s")}</small></div>
      </div>
      <Handle type="source" position={Position.Right} />
    </section>,
    scene: <section className={styles.card + " " + styles.mint}>
      <Heading title="Scene prompt" icon={<TextAlignStart />} />
      <div className={styles.body}>
        <textarea aria-label="Scene prompt" className="nodrag nowheel" maxLength={3000} value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe your shot…" />
        <div className={styles.row}><button className="nodrag" onClick={() => setPrompt(defaultPrompt)}>Reset prompt</button><small>{prompt.length} / 3000</small></div>
      </div>
      <Handle type="source" position={Position.Right} />
    </section>,
    engine: <section className={styles.card + " " + styles.generator}>
      <Heading title="Image generator" icon={<Sparkles />} />
      <div className={styles.body + " nodrag"}>
        <label>Model</label>
        <button className={styles.model} onClick={() => open("identity")}><i><Aperture size={22} /></i>{model}<ChevronDown size={16} /></button>
        <label>Aspect ratio</label>
        <div className={styles.ratios}>{ratios.map(r => <button key={r} aria-pressed={ratio === r} onClick={() => setRatio(r)}>
          <span style={{ aspectRatio: r.replace(":", "/"), height: r === "16:9" ? 11 : 17 }} />{r}</button>)}</div>
        <div className={styles.row}><small>Resolution</small><strong>1K</strong></div>
        <button className={styles.primary} onClick={run} disabled={busy}><Play size={15} fill="currentColor" />Generate <span /><Zap size={14} fill="currentColor" />5 credits</button>
      </div>
      <Handle id="face" type="target" position={Position.Left} style={{ top: "27%" }} />
      <Handle id="scene" type="target" position={Position.Left} style={{ top: "71%", background: "#59d4c4" }} />
      <Handle type="source" position={Position.Right} />
    </section>,
    output: <section className={styles.card + " " + styles.output}>
      <Heading title="Output" icon={<ImageIcon />}><button className="nodrag" title="Full screen" onClick={() => open("preview")}><Expand size={16} /></button></Heading>
      <button className={styles.photo + " nodrag"} onClick={() => open("preview")}><img src={image} alt="Influencer portrait" />{!output && <span>Example</span>}</button>
      <div className={styles.foot + " nodrag"}><button onClick={() => choose([image])}><ScanFace size={15} />Use as identity</button><button onClick={download} title="Download image"><Download size={17} /></button></div>
      <Handle id="engine" type="target" position={Position.Left} />
    </section>,
  };

  function focusGroup(ids: string[], duration = 250) {
    return flow.fitView({ nodes: ids.map(id => ({ id })), padding: { x: 20, y: 95 }, duration, maxZoom: 1.1 });
  }

  const fit = () => flow.fitView({ padding: { left: 100, right: 55, top: 52, bottom: 82 }, duration: 250, maxZoom: 1.2 });
  return <div className={styles.studio}>
    <header className={styles.top}>
      <Link href="/" title="Home"><img width={32} height={32} src="/higsfield.png" alt="Higsfield" /></Link>
      <span className={styles.divider} />
      <h1>Influencer Studio</h1>
      <div className={styles.spacer} />
      {credits !== undefined && <small><Zap size={14} />{credits.toLocaleString()}</small>}
      <button onClick={() => open("history")} title="History"><History size={17} /><span>History</span></button>
      <button className={styles.train} onClick={() => open("train")}><Box size={16} />Train LoRA</button>
      {status === "authenticated" ? <button className={styles.primary} onClick={run}><Play size={14} fill="currentColor" />Run</button> : <Link href={login} className={styles.primary}>Sign in</Link>}
    </header>
    <div className={styles.board}>
      <ReactFlow nodes={nodes.map(n => ({ ...n, data: { content: parts[n.id] } }))} edges={edges} nodeTypes={nodeTypes}
        onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={connect}
        onEdgeDoubleClick={(_, edge) => setEdges(prev => prev.filter(e => e.id !== edge.id))}
        isValidConnection={c => wires.some(w => w.source === c.source && w.target === c.target && w.targetHandle === c.targetHandle)}
        nodesDraggable={!hand} panOnDrag fitView fitViewOptions={{ padding: { left: 100, right: 55, top: 52, bottom: 82 }, maxZoom: 1.2 }} minZoom={0.2} maxZoom={2}
        proOptions={{ hideAttribution: true }} connectionLineStyle={{stroke:"#b69aff",strokeWidth:2}}>
        <Background gap={21} size={1.2} color="#38383f" />
      </ReactFlow>
      <div className={styles.tools}>
        <button title="Select and move nodes" aria-pressed={!hand} onClick={() => setHand(false)}><MousePointer2 size={18} /></button>
        <button title="Pan canvas" aria-pressed={hand} onClick={() => setHand(true)}><Hand size={18} /></button>
        <hr />
        <button title="Choose identity" onClick={() => open("identity")}><ScanFace size={19} /></button>
        <button title="Arrange and reconnect nodes" onClick={() => { setNodes(initialNodes); setEdges(wires); requestAnimationFrame(fit); }}><LayoutGrid size={18} /></button>
        <button title="Canvas help" onClick={() => open("help")}><CircleHelp size={18} /></button>
      </div>
      <div className={styles.jump}>
        <button onClick={() => focusGroup(["face", "scene"])}>Inputs</button>
        <button onClick={() => focusGroup(["engine"])}>Generator</button>
        <button onClick={() => focusGroup(["output"])}>Output</button>
      </div>
      <div className={styles.zoom}>
        <button title="Zoom out" onClick={() => flow.zoomOut()}><Minus size={16} /></button>
        <button title="Actual size" onClick={() => flow.zoomTo(1)}>{Math.round(zoom*100)}%</button>
        <button title="Zoom in" onClick={() => flow.zoomIn()}><Plus size={16} /></button>
        <hr /><button title="Fit canvas" onClick={fit}><Focus size={17} /></button>
      </div>
      {error && !panel && <p className={styles.toast}>{error}</p>}
    </div>
    <dialog ref={dialog} className={styles.dialog} onCancel={e => busy ? e.preventDefault() : setPanel(null)}
      onClick={e => { if (e.target === dialog.current && !busy) open(null); }}>
      <article>
        <button title="Close" className={styles.close} disabled={busy} onClick={() => open(null)}><X size={18} /></button>
        {panel === "preview" && <img className={styles.preview} src={image} alt="Full image" />}
        {panel === "help" && <><h2>Canvas controls</h2><p>Drag a node by its title. Scroll or pinch to zoom. Drag the background to pan.</p><p>Double-click a wire to disconnect it. Drag between matching ports to reconnect. Disconnect Identity for text-only generation.</p><p>Use the grid tool to restore the starting connections. Generated photos are saved in History. Canvas edits last for this visit.</p></>}
        {panel === "identity" && <><h2>Choose identity</h2><p>FLUX 3.1 uses up to three views of the same person. Include a clear front portrait and side angles.</p>
          <label className={styles.upload}><Upload size={19} />Upload 1–3 portraits<input hidden type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => upload(e.target.files)} /></label>
          <button className={styles.list} onClick={() => choose(samples)}><img src={samples[0]} alt="" />Sofia · Example <span />FLUX 3.1</button>
          {avatars.map(a => <button className={styles.list} key={a.clientId} onClick={() => choose([a.baseImage, ...a.approvedViews ?? []], a)}><img src={a.baseImage} alt="" />{a.name}<span />FLUX 3.1</button>)}
          {jobs.map(j => <button className={styles.list} disabled={j.status !== "ready"} key={j.id} onClick={() => choose([], undefined, j.id)}><Box size={18} />{j.name}<span />LoRA · {j.status}</button>)}
          <button className={styles.list} onClick={() => open("train")}><Plus size={18} />Train a portrait LoRA</button>
          <Link className={styles.list} href="/avatar">Manage avatars <ArrowUpRight size={16} /></Link>
        </>}
        {panel === "history" && <><h2>Recent images</h2>
          {!history.length && <p>Generated photos will appear here.</p>}
          <div className={styles.gallery}>{history.map(item => <button key={item.cloudinaryUrl} title={item.prompt} onClick={() => { setOutput(item.cloudinaryUrl); open(null); }}><img src={item.cloudinaryUrl} alt={item.prompt} /></button>)}</div>
          <Link className={styles.list} href="/explore">Explore community images <ArrowUpRight size={16} /></Link>
        </>}
        {panel === "train" && <><h2>Train a portrait LoRA</h2>
          <p>Use 10–20 different photos of one person with varied angles and expressions. A trained identity runs on FLUX LoRA. For a few photos, use FLUX 3.1 references.</p>
          {admin ? <form onSubmit={e => { e.preventDefault(); void submit("train"); }}>
            <input required maxLength={40} placeholder="Identity name" value={trainingName} onChange={e => setTrainingName(e.target.value)} />
            <label className={styles.upload}><Upload size={18} />{photos.length ? photos.length + " photos selected" : "Select training photos"}<input hidden type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => setPhotos(Array.from(e.target.files ?? []))} /></label>
            <p>1,000 steps · Estimated $2.40 billed to the connected fal.ai account. Training continues after you close this window.</p>
            <label className={styles.confirm}><input type="checkbox" required />I have permission to use these photos and approve the training charge.</label>
            <button className={styles.primary} disabled={busy || photos.length < 10 || photos.length > 20 || !trainingName.trim()}>{busy ? "Preparing…" : "Start paid training"}</button>
          </form> : <p>Paid training requires an administrator account.</p>}
          <button className={styles.list} onClick={() => open("identity")} disabled={busy}>View identities and training status <ArrowUpRight size={16} /></button>
        </>}
        {panel === "run" && <><h2>Generate one image</h2><p>{model} · {ratio} · {hasFace ? identity : "Text only"}</p>
          {problem ? <p>{problem}</p> : <><p>{prompt}</p><button disabled={busy || status !== "authenticated" || (credits !== undefined && credits < 5)} className={styles.primary} onClick={() => submit("run")}>{busy ? <><LoaderCircle className="animate-spin" size={16} />Generating…</> : "Confirm · 5 credits"}</button>
          {credits !== undefined && credits < 5 && <Link className={styles.list} href="/pricing">Get credits <ArrowUpRight size={15} /></Link>}</>}
        </>}
        {status !== "authenticated" && panel !== "preview" && panel !== "help" && <Link className={styles.primary} href={login}>Sign in to continue</Link>}
        {error && <p role="alert">{error}</p>}
      </article>
    </dialog>
  </div>;
}

export default function Studio() {
  return <ReactFlowProvider><Canvas /></ReactFlowProvider>;
}
