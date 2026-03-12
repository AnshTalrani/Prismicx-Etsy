/**
 * AgentBuilder — Full-featured agent creation / editing form
 * ----------------------------------------------------------
 * Rendered inside a Dialog on the AIAgents page and (optionally)
 * inline inside the Workflow Builder when creating agents from a
 * voice_agent node.
 *
 * Supports:
 *  - Name, description, role, avatar
 *  - System prompt / personality
 *  - Model config (provider, model, temperature)
 *  - Voice config (provider, voice ID)
 *  - Behaviour (silence timeout, max duration, interruptions)
 *  - Channels, skills/tags
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Mic,
  Brain,
  Sliders,
  Tag,
  Save,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Agent, CreateAgentPayload } from '@/services/agents';

// ============================================================================
// CONSTANTS
// ============================================================================

const MODEL_PROVIDERS = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'groq', label: 'Groq' },
  { value: 'deepinfra', label: 'DeepInfra' },
  { value: 'together-ai', label: 'Together AI' },
];

const MODELS_BY_PROVIDER: Record<string, { value: string; label: string }[]> = {
  openai: [
    { value: 'gpt-4o', label: 'GPT-4o' },
    { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
    { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
  ],
  anthropic: [
    { value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet' },
    { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus' },
  ],
  groq: [
    { value: 'llama-3.1-70b-versatile', label: 'Llama 3.1 70B' },
    { value: 'mixtral-8x7b-32768', label: 'Mixtral 8x7B' },
  ],
  deepinfra: [
    { value: 'meta-llama/Meta-Llama-3.1-70B-Instruct', label: 'Llama 3.1 70B' },
  ],
  'together-ai': [
    { value: 'meta-llama/Llama-3-70b-chat-hf', label: 'Llama 3 70B' },
  ],
};

const VOICE_PROVIDERS = [
  { value: '11labs', label: 'ElevenLabs' },
  { value: 'playht', label: 'PlayHT' },
  { value: 'deepgram', label: 'Deepgram' },
  { value: 'rime-ai', label: 'Rime AI' },
  { value: 'azure', label: 'Azure TTS' },
];

const POPULAR_VOICES: Record<string, { value: string; label: string }[]> = {
  '11labs': [
    { value: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel (Default)' },
    { value: 'ErXwobaYiN019PkySvjV', label: 'Antoni' },
    { value: 'EXAVITQu4vr4xnSDxMaL', label: 'Bella' },
    { value: 'MF3mGyEYCl7XYWbV9V6O', label: 'Elli' },
    { value: 'TxGEqnHWrfWFTfGW9XjX', label: 'Josh' },
    { value: 'pNInz6obpgDQGcFmaJgB', label: 'Adam' },
  ],
  playht: [
    { value: 'jennifer', label: 'Jennifer' },
    { value: 'matt', label: 'Matt' },
  ],
  deepgram: [
    { value: 'aura-asteria-en', label: 'Asteria' },
    { value: 'aura-luna-en', label: 'Luna' },
  ],
  'rime-ai': [
    { value: 'mist', label: 'Mist' },
  ],
  azure: [
    { value: 'en-US-JennyNeural', label: 'Jenny' },
    { value: 'en-US-GuyNeural', label: 'Guy' },
  ],
};

const CHANNEL_OPTIONS = ['Voice', 'Web Chat', 'SMS', 'Email', 'WhatsApp'] as const;

// ============================================================================
// COMPONENT
// ============================================================================

interface AgentBuilderProps {
  /** If provided, we're editing an existing agent */
  agent?: Agent;
  /** Called after successful save */
  onSave: (agent: Agent) => void;
  /** Called when user cancels */
  onCancel: () => void;
  /** If true, show a loading spinner on the save button */
  saving?: boolean;
}

const AgentBuilder: React.FC<AgentBuilderProps> = ({
  agent,
  onSave,
  onCancel,
  saving = false,
}) => {
  // ── Form State ─────────────────────────────────────────────
  const [name, setName] = useState(agent?.name || '');
  const [description, setDescription] = useState(agent?.description || '');
  const [role, setRole] = useState(agent?.role || '');
  const [firstMessage, setFirstMessage] = useState(agent?.firstMessage || 'Hello! How can I help you today?');
  const [systemPrompt, setSystemPrompt] = useState(agent?.systemPrompt || '');
  const [modelProvider, setModelProvider] = useState(agent?.modelProvider || 'openai');
  const [modelName, setModelName] = useState(agent?.modelName || 'gpt-4o');
  const [temperature, setTemperature] = useState(agent?.temperature ?? 0.7);
  const [maxTokens, setMaxTokens] = useState(agent?.maxTokens ?? 1024);
  const [voiceProvider, setVoiceProvider] = useState(agent?.voiceProvider || '11labs');
  const [voiceId, setVoiceId] = useState(agent?.voiceId || '21m00Tcm4TlvDq8ikWAM');
  const [endCallOnSilence, setEndCallOnSilence] = useState(agent?.endCallOnSilence ?? true);
  const [silenceTimeout, setSilenceTimeout] = useState(agent?.silenceTimeoutSeconds ?? 30);
  const [maxDuration, setMaxDuration] = useState(agent?.maxDurationSeconds ?? 600);
  const [interruptions, setInterruptions] = useState(agent?.interruptionsEnabled ?? true);
  const [channels, setChannels] = useState<string[]>(agent?.channels || ['Voice']);
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>(agent?.skills || []);

  // Collapsible sections
  const [showVoice, setShowVoice] = useState(true);
  const [showModel, setShowModel] = useState(true);
  const [showBehaviour, setShowBehaviour] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Reset model name when provider changes
  useEffect(() => {
    const models = MODELS_BY_PROVIDER[modelProvider];
    if (models && !models.some((m) => m.value === modelName)) {
      setModelName(models[0].value);
    }
  }, [modelProvider]);

  // Reset voice when provider changes
  useEffect(() => {
    const voices = POPULAR_VOICES[voiceProvider];
    if (voices && !voices.some((v) => v.value === voiceId)) {
      setVoiceId(voices[0]?.value || '');
    }
  }, [voiceProvider]);

  // ── Handlers ───────────────────────────────────────────────
  const toggleChannel = (ch: string) => {
    setChannels((prev) =>
      prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch],
    );
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
      setSkillInput('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload: CreateAgentPayload = {
      name,
      description: description || undefined,
      role: role || undefined,
      firstMessage,
      systemPrompt: systemPrompt || undefined,
      modelProvider,
      modelName,
      temperature,
      maxTokens,
      voiceProvider,
      voiceId,
      endCallOnSilence,
      silenceTimeoutSeconds: silenceTimeout,
      maxDurationSeconds: maxDuration,
      interruptionsEnabled: interruptions,
      channels: channels as CreateAgentPayload['channels'],
      skills,
      status: 'active',
    };

    // onSave is handled by the parent — it calls the store's create/update
    onSave(payload as unknown as Agent);
  };

  // ── Section Toggle ─────────────────────────────────────────
  const SectionHeader: React.FC<{
    icon: React.ReactNode;
    label: string;
    open: boolean;
    toggle: () => void;
  }> = ({ icon, label, open, toggle }) => (
    <button
      type="button"
      onClick={toggle}
      className="flex items-center justify-between w-full py-2 px-1 text-sm font-semibold text-foreground hover:text-primary transition-colors"
    >
      <span className="flex items-center gap-2">
        {icon}
        {label}
      </span>
      {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
    </button>
  );

  // ── Render ─────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
      {/* ──────────── Identity ──────────── */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="agent-name">Name *</Label>
            <Input
              id="agent-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Morgan Sales Agent"
              required
            />
          </div>
          <div>
            <Label htmlFor="agent-role">Role</Label>
            <Input
              id="agent-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Lead Qualification"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="agent-desc">Description</Label>
          <Textarea
            id="agent-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this agent do?"
            rows={2}
          />
        </div>
        <div>
          <Label htmlFor="agent-first-msg">First Message *</Label>
          <Textarea
            id="agent-first-msg"
            value={firstMessage}
            onChange={(e) => setFirstMessage(e.target.value)}
            placeholder="Hello! I'm your AI assistant. How can I help?"
            rows={2}
            required
          />
        </div>
        <div>
          <Label htmlFor="agent-prompt">System Prompt / Personality</Label>
          <Textarea
            id="agent-prompt"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="You are a friendly sales agent who qualifies leads..."
            rows={4}
          />
        </div>
      </div>

      {/* ──────────── Model Configuration ──────────── */}
      <div className="border border-border rounded-lg px-3 pb-3">
        <SectionHeader
          icon={<Brain className="h-4 w-4" />}
          label="Model Configuration"
          open={showModel}
          toggle={() => setShowModel((p) => !p)}
        />
        <AnimatePresence>
          {showModel && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-3 overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Provider</Label>
                  <Select value={modelProvider} onValueChange={setModelProvider}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {MODEL_PROVIDERS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Model</Label>
                  <Select value={modelName} onValueChange={setModelName}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(MODELS_BY_PROVIDER[modelProvider] || []).map((m) => (
                        <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Temperature: {temperature.toFixed(1)}</Label>
                <Slider
                  value={[temperature]}
                  onValueChange={([v]) => setTemperature(v)}
                  min={0}
                  max={2}
                  step={0.1}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Max Tokens</Label>
                <Input
                  type="number"
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(Number(e.target.value))}
                  min={64}
                  max={128000}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ──────────── Voice Configuration ──────────── */}
      <div className="border border-border rounded-lg px-3 pb-3">
        <SectionHeader
          icon={<Mic className="h-4 w-4" />}
          label="Voice Configuration"
          open={showVoice}
          toggle={() => setShowVoice((p) => !p)}
        />
        <AnimatePresence>
          {showVoice && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-3 overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Voice Provider</Label>
                  <Select value={voiceProvider} onValueChange={setVoiceProvider}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {VOICE_PROVIDERS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Voice</Label>
                  <Select value={voiceId} onValueChange={setVoiceId}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(POPULAR_VOICES[voiceProvider] || []).map((v) => (
                        <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Or paste a custom Voice ID</Label>
                <Input
                  value={voiceId}
                  onChange={(e) => setVoiceId(e.target.value)}
                  placeholder="Custom voice ID"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ──────────── Behaviour ──────────── */}
      <div className="border border-border rounded-lg px-3 pb-3">
        <SectionHeader
          icon={<Sliders className="h-4 w-4" />}
          label="Call Behaviour"
          open={showBehaviour}
          toggle={() => setShowBehaviour((p) => !p)}
        />
        <AnimatePresence>
          {showBehaviour && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-3 overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <Label>End call on silence</Label>
                <Switch checked={endCallOnSilence} onCheckedChange={setEndCallOnSilence} />
              </div>
              {endCallOnSilence && (
                <div>
                  <Label>Silence Timeout (seconds)</Label>
                  <Input
                    type="number"
                    value={silenceTimeout}
                    onChange={(e) => setSilenceTimeout(Number(e.target.value))}
                    min={5}
                    max={300}
                  />
                </div>
              )}
              <div>
                <Label>Max Call Duration (seconds)</Label>
                <Input
                  type="number"
                  value={maxDuration}
                  onChange={(e) => setMaxDuration(Number(e.target.value))}
                  min={30}
                  max={3600}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Allow interruptions</Label>
                <Switch checked={interruptions} onCheckedChange={setInterruptions} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ──────────── Channels & Skills ──────────── */}
      <div className="border border-border rounded-lg px-3 pb-3">
        <SectionHeader
          icon={<Tag className="h-4 w-4" />}
          label="Channels & Skills"
          open={showAdvanced}
          toggle={() => setShowAdvanced((p) => !p)}
        />
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-3 overflow-hidden"
            >
              <div>
                <Label className="mb-1 block">Channels</Label>
                <div className="flex flex-wrap gap-2">
                  {CHANNEL_OPTIONS.map((ch) => (
                    <Badge
                      key={ch}
                      variant={channels.includes(ch) ? 'default' : 'outline'}
                      className="cursor-pointer select-none"
                      onClick={() => toggleChannel(ch)}
                    >
                      {ch}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <Label className="mb-1 block">Skills / Tags</Label>
                <div className="flex gap-2">
                  <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Add a skill..."
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  />
                  <Button type="button" variant="secondary" size="sm" onClick={addSkill}>
                    Add
                  </Button>
                </div>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {skills.map((s) => (
                      <Badge
                        key={s}
                        variant="secondary"
                        className="cursor-pointer"
                        onClick={() => setSkills((prev) => prev.filter((x) => x !== s))}
                      >
                        {s} ×
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ──────────── Actions ──────────── */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1 flyn-button-gradient" disabled={!name || !firstMessage || saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              {agent ? 'Update Agent' : 'Create Agent'}
            </>
          )}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default AgentBuilder;
