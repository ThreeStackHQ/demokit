"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Send,
  Plus,
  GripVertical,
  Upload,
  Trash2,
  X,
  Check,
} from "lucide-react";
import type { DemoStep, Hotspot } from "@/lib/types";

// ---- Types ----
interface LocalStep extends DemoStep {
  screenshotPreview?: string;
}

// ---- Mock data ----
const MOCK_STEPS: LocalStep[] = [
  {
    id: "step-1",
    demoId: "demo-1",
    order: 1,
    title: "Product Overview",
    body: "This is the main dashboard where users can see all their metrics at a glance.",
    hotspots: [
      { id: "h1", x: 30, y: 40, label: "Analytics", description: "Click here to view analytics" },
      { id: "h2", x: 65, y: 25, label: "Create New", description: "Start a new demo here" },
    ],
  },
  {
    id: "step-2",
    demoId: "demo-1",
    order: 2,
    title: "Feature Walkthrough",
    body: "Highlight key features of your product.",
    hotspots: [],
  },
];

// ---- Hotspot Popover ----
interface HotspotPopoverProps {
  hotspot: Hotspot;
  onSave: (updated: Hotspot) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

function HotspotPopover({ hotspot, onSave, onDelete, onClose }: HotspotPopoverProps) {
  const [label, setLabel] = useState(hotspot.label);
  const [description, setDescription] = useState(hotspot.description);

  return (
    <div
      className="absolute z-30 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-4 w-64"
      style={{
        left: `calc(${hotspot.x}% + 20px)`,
        top: `calc(${hotspot.y}% - 20px)`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-slate-50">Edit Hotspot</h4>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="space-y-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Label</label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-50 focus:outline-none focus:border-indigo-500"
            placeholder="Button label"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-50 focus:outline-none focus:border-indigo-500 resize-none"
            placeholder="Describe this hotspot..."
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onSave({ ...hotspot, label, description })}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
          >
            <Check className="w-3.5 h-3.5" /> Save
          </button>
          <button
            onClick={() => onDelete(hotspot.id)}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-800 text-red-400 hover:bg-red-900/30 text-xs font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Main Builder Page ----
export default function BuilderPage({ params }: { params: { id: string } }) {
  const [demoTitle, setDemoTitle] = useState("Untitled Demo");
  const [steps, setSteps] = useState<LocalStep[]>(MOCK_STEPS);
  const [activeStepId, setActiveStepId] = useState(MOCK_STEPS[0]?.id ?? null);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeStep = steps.find((s) => s.id === activeStepId) ?? null;
  const activeHotspot = activeStep?.hotspots.find((h) => h.id === activeHotspotId) ?? null;

  // ---- Handlers ----
  const handleAddStep = () => {
    const newStep: LocalStep = {
      id: `step-${Date.now()}`,
      demoId: params.id,
      order: steps.length + 1,
      title: `Step ${steps.length + 1}`,
      body: "",
      hotspots: [],
    };
    setSteps((prev) => [...prev, newStep]);
    setActiveStepId(newStep.id);
    // TODO: POST /api/demos/[id]/steps
  };

  const handleDeleteStep = (stepId: string) => {
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
    if (activeStepId === stepId) {
      setActiveStepId(steps[0]?.id !== stepId ? steps[0]?.id ?? null : steps[1]?.id ?? null);
    }
    // TODO: DELETE /api/demos/[id]/steps/[stepId]
  };

  const handleUpdateStep = (updates: Partial<LocalStep>) => {
    setSteps((prev) => prev.map((s) => (s.id === activeStepId ? { ...s, ...updates } : s)));
  };

  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!activeStep || activeHotspotId) {
      setActiveHotspotId(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newHotspot: Hotspot = {
      id: `h-${Date.now()}`,
      x,
      y,
      label: "New hotspot",
      description: "",
    };
    handleUpdateStep({ hotspots: [...(activeStep.hotspots ?? []), newHotspot] });
    setActiveHotspotId(newHotspot.id);
    // TODO: POST /api/demos/[id]/steps/[stepId]/hotspots
  };

  const handleSaveHotspot = (updated: Hotspot) => {
    if (!activeStep) return;
    handleUpdateStep({
      hotspots: activeStep.hotspots.map((h) => (h.id === updated.id ? updated : h)),
    });
    setActiveHotspotId(null);
    // TODO: PATCH /api/demos/[id]/steps/[stepId]/hotspots/[hotspotId]
  };

  const handleDeleteHotspot = (hotspotId: string) => {
    if (!activeStep) return;
    handleUpdateStep({ hotspots: activeStep.hotspots.filter((h) => h.id !== hotspotId) });
    setActiveHotspotId(null);
    // TODO: DELETE /api/demos/[id]/steps/[stepId]/hotspots/[hotspotId]
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    handleUpdateStep({ screenshotPreview: url });
    // TODO: POST /api/demos/[id]/steps/[stepId]/screenshot (upload to R2)
  };

  const handleSave = () => {
    // TODO: PATCH /api/demos/[id]
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-950">
      {/* ── Top toolbar ── */}
      <div className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <Link
            href="/demos"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <input
            value={demoTitle}
            onChange={(e) => setDemoTitle(e.target.value)}
            className="bg-transparent border-none outline-none text-slate-50 font-semibold text-base placeholder:text-slate-500 min-w-0 w-48 focus:ring-0"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            {saved ? "Saved!" : "Save"}
          </button>
          <button
            disabled={steps.length === 0}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
          >
            <Send className="w-4 h-4" />
            Publish
          </button>
        </div>
      </div>

      {/* ── Panels ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Panel 1: Step List ── */}
        <div className="w-64 shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-slate-50">Steps</h2>
            <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
              {steps.length}
            </span>
          </div>

          {/* Scrollable step list */}
          <div className="flex-1 overflow-y-auto py-2">
            {steps.map((step, idx) => {
              const isActive = step.id === activeStepId;
              return (
                <div
                  key={step.id}
                  onClick={() => setActiveStepId(step.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 cursor-pointer transition-colors ${
                    isActive
                      ? "bg-indigo-500/10 border-l-2 border-indigo-500"
                      : "hover:bg-slate-800 border-l-2 border-transparent"
                  }`}
                >
                  <GripVertical className="w-4 h-4 text-slate-600 shrink-0" />
                  <div className="w-10 h-10 rounded bg-slate-800 shrink-0 flex items-center justify-center overflow-hidden">
                    {step.screenshotPreview ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={step.screenshotPreview} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold text-slate-500">{idx + 1}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500">Step {idx + 1}</p>
                    <p className="text-sm text-slate-200 font-medium truncate">{step.title}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add step */}
          <div className="p-3 border-t border-slate-800">
            <button
              onClick={handleAddStep}
              className="flex items-center justify-center gap-2 w-full py-2 rounded-lg border border-dashed border-slate-600 text-indigo-400 hover:text-indigo-300 hover:border-indigo-500/50 text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Step
            </button>
          </div>
        </div>

        {/* ── Panel 2: Preview Pane ── */}
        <div
          ref={previewRef}
          className="flex-1 bg-slate-950 relative overflow-hidden flex flex-col items-center justify-center"
          onClick={handlePreviewClick}
        >
          {activeStep ? (
            <>
              {/* Screenshot or placeholder */}
              <div className="relative w-full h-full flex items-center justify-center p-8">
                {activeStep.screenshotPreview ? (
                  <div className="relative max-h-full max-w-full w-full h-full flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeStep.screenshotPreview}
                      alt="Screenshot"
                      className="max-h-full max-w-full object-contain rounded-xl border border-slate-800 shadow-2xl"
                    />
                    {/* Hotspot pins */}
                    {activeStep.hotspots.map((hotspot, i) => (
                      <div key={hotspot.id}>
                        <button
                          className="absolute w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center border-2 border-white cursor-pointer text-xs font-bold shadow-lg hover:scale-110 transition-transform z-20"
                          style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%`, transform: "translate(-50%, -50%)" }}
                          onClick={(e) => { e.stopPropagation(); setActiveHotspotId(hotspot.id); }}
                        >
                          {i + 1}
                        </button>
                        {activeHotspotId === hotspot.id && (
                          <HotspotPopover
                            hotspot={hotspot}
                            onSave={handleSaveHotspot}
                            onDelete={handleDeleteHotspot}
                            onClose={() => setActiveHotspotId(null)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  /* Placeholder */
                  <div className="rounded-xl border-2 border-dashed border-slate-700 bg-slate-900/50 w-full max-w-2xl aspect-video flex flex-col items-center justify-center relative">
                    {/* Hotspot pins on placeholder */}
                    {activeStep.hotspots.map((hotspot, i) => (
                      <div key={hotspot.id}>
                        <button
                          className="absolute w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center border-2 border-white cursor-pointer text-xs font-bold shadow-lg hover:scale-110 transition-transform z-20"
                          style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%`, transform: "translate(-50%, -50%)" }}
                          onClick={(e) => { e.stopPropagation(); setActiveHotspotId(hotspot.id); }}
                        >
                          {i + 1}
                        </button>
                        {activeHotspotId === hotspot.id && (
                          <HotspotPopover
                            hotspot={hotspot}
                            onSave={handleSaveHotspot}
                            onDelete={handleDeleteHotspot}
                            onClose={() => setActiveHotspotId(null)}
                          />
                        )}
                      </div>
                    ))}
                    <div className="text-center pointer-events-none">
                      <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-3">
                        <Upload className="w-5 h-5 text-slate-500" />
                      </div>
                      <p className="text-slate-400 text-sm font-medium">No screenshot uploaded</p>
                      <p className="text-slate-500 text-xs mt-1">Click anywhere to place a hotspot</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Hint */}
              {activeStep.hotspots.length === 0 && (
                <p className="absolute bottom-6 left-0 right-0 text-center text-slate-500 text-sm pointer-events-none">
                  Click anywhere to place a hotspot
                </p>
              )}
            </>
          ) : (
            <div className="text-center">
              <p className="text-slate-400 text-sm">Select a step or create one to start editing</p>
            </div>
          )}
        </div>

        {/* ── Panel 3: Step Details ── */}
        <div className="w-72 shrink-0 bg-slate-900 border-l border-slate-800 flex flex-col p-4">
          <h2 className="text-sm font-semibold text-slate-50 mb-4">Step Details</h2>

          {activeStep ? (
            <div className="flex flex-col gap-4 flex-1">
              {/* Title */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Step Title</label>
                <input
                  value={activeStep.title}
                  onChange={(e) => handleUpdateStep({ title: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-50 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="Enter step title..."
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
                <textarea
                  value={activeStep.body}
                  onChange={(e) => handleUpdateStep({ body: e.target.value })}
                  rows={4}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-50 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                  placeholder="Describe what happens in this step..."
                />
              </div>

              {/* Upload screenshot */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Screenshot</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="flex flex-col items-center justify-center w-full border-2 border-dashed border-slate-700 hover:border-indigo-500/50 rounded-xl p-4 transition-colors group"
                >
                  <Upload className="w-6 h-6 text-slate-500 group-hover:text-indigo-400 mb-2 transition-colors" />
                  <span className="text-sm font-medium text-slate-400 group-hover:text-slate-200 transition-colors">
                    Upload Screenshot
                  </span>
                  <span className="text-xs text-slate-600 mt-0.5">PNG, JPG, WebP up to 10MB</span>
                </button>
                {activeStep.screenshotPreview && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-slate-700 aspect-video bg-slate-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={activeStep.screenshotPreview} alt="Screenshot" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Hotspots summary */}
              <div>
                <p className="text-xs font-medium text-slate-400 mb-1">
                  Hotspots ({activeStep.hotspots.length})
                </p>
                {activeStep.hotspots.length > 0 ? (
                  <div className="space-y-1">
                    {activeStep.hotspots.map((h, i) => (
                      <div key={h.id} className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                          {i + 1}
                        </span>
                        <span className="truncate">{h.label}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-600">Click the preview to add hotspots</p>
                )}
              </div>

              {/* Spacer */}
              <div className="flex-1" />

              {/* Delete step */}
              <button
                onClick={() => handleDeleteStep(activeStep.id)}
                className="flex items-center justify-center gap-2 w-full py-2 rounded-lg border border-red-800/50 text-red-400 hover:bg-red-900/20 text-sm font-medium transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Step
              </button>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-slate-500 text-sm text-center">
                Select a step to edit its details
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
