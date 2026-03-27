import React, { useState, useEffect, useRef } from 'react';
import Vapi from '@vapi-ai/web';
import { Bot, Phone, PhoneOff, Mic, Loader2, User, Building, Briefcase } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Candidate {
    id: string;
    source: string;
    name?: string;
    email?: string;
    phone?: string;
    notes?: string;
    role?: string;
    data: unknown; // original node output
}

interface VapiWebCallerProps {
    nodeOutputs: Record<string, unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function getString(value: unknown): string | undefined {
    return typeof value === 'string' ? value : undefined;
}

export const VapiWebCaller: React.FC<VapiWebCallerProps> = ({ nodeOutputs }) => {
    const { toast } = useToast();
    const [candidates, setCandidates] = useState<Candidate[]>([]);

    const [defaultAssistantId, setDefaultAssistantId] = useState<string | null>(null);

    // Vapi State
    const [callStatus, setCallStatus] = useState<"idle" | "loading" | "active">("idle");
    const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);
    const vapiRef = useRef<Vapi | null>(null);

    // 1. Extract Candidates from Node Outputs
    useEffect(() => {
        if (!nodeOutputs) return;

        const extracted: Candidate[] = [];

        // Look through all node outputs to find people/entities
        Object.entries(nodeOutputs).forEach(([nodeId, output]) => {
            const outputObj = isRecord(output) ? output : {};

            // HR Employee
            const employee = isRecord(outputObj.employee) ? outputObj.employee : null;
            if (employee) {
                extracted.push({
                    id: `${nodeId}_${(typeof employee._id === 'string' ? employee._id : Date.now())}`,
                    source: 'HR Module',
                    name: getString(employee.name),
                    email: getString(employee.email),
                    phone: getString(employee.phone),
                    notes: getString(employee.notes),
                    role: getString(employee.position) || getString(employee.department),
                    data: employee,
                });
            }

            // Church Member
            const member = isRecord(outputObj.member) ? outputObj.member : null;
            if (member) {
                extracted.push({
                    id: `${nodeId}_${(typeof member._id === 'string' ? member._id : Date.now())}`,
                    source: 'Church Module',
                    name: getString(member.name),
                    email: getString(member.email),
                    phone: getString(member.phone),
                    notes: getString(member.notes),
                    role: getString(member.membership_type),
                    data: member,
                });
            }

            // Coaches Client
            const client = isRecord(outputObj.client) ? outputObj.client : null;
            if (client) {
                extracted.push({
                    id: `${nodeId}_${(typeof client._id === 'string' ? client._id : Date.now())}`,
                    source: 'Coaches Module',
                    name: getString(client.name),
                    email: getString(client.email),
                    phone: getString(client.phone),
                    notes: getString(client.notes),
                    role: getString(client.goal) || getString(client.program),
                    data: client,
                });
            }

            // Freelancer
            const project = isRecord(outputObj.project) ? outputObj.project : null;
            if (project) {
                extracted.push({
                    id: `${nodeId}_${(typeof project._id === 'string' ? project._id : Date.now())}`,
                    source: 'Freelancer Module',
                    name: getString(project.client_name),
                    email: getString(project.client_email),
                    phone: getString(project.client_phone),
                    notes: getString(project.notes),
                    role: getString(project.project_type),
                    data: project,
                });
            }

            // CRM Contact (just in case)
            const contact = isRecord(outputObj.contact) ? outputObj.contact : null;
            if (contact && contact.name) {
                extracted.push({
                    id: `${nodeId}_${(typeof contact._id === 'string' ? contact._id : Date.now())}`,
                    source: 'CRM',
                    name: getString(contact.name),
                    email: getString(contact.email),
                    phone: getString(contact.phone),
                    notes: getString(contact.notes),
                    role: 'Contact',
                    data: contact,
                });
            }
        });

        setCandidates(extracted);
    }, [nodeOutputs]);

    // 2. Initialize Vapi
    useEffect(() => {
        const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;
        if (publicKey) {
            vapiRef.current = new Vapi(publicKey);

            vapiRef.current.on('call-start', () => {
                setCallStatus('active');
                toast({ title: 'Call Connected', description: 'You are now speaking with the AI.' });
            });

            vapiRef.current.on('call-end', () => {
                setCallStatus('idle');
                setActiveCandidateId(null);
                toast({ title: 'Call Ended', description: 'The voice session has ended.' });
            });

            vapiRef.current.on('error', (e: unknown) => {
                console.error('Vapi Error:', e);
                setCallStatus('idle');
                setActiveCandidateId(null);
                const message =
                    isRecord(e) && typeof e.message === 'string'
                        ? e.message
                        : undefined;
                toast({
                    variant: 'destructive',
                    title: 'Connection Error',
                    description: message || 'Could not connect to voice service.',
                });
            });
        }

        return () => {
            if (vapiRef.current) {
                vapiRef.current.stop();
            }
        };
    }, [toast]);

    useEffect(() => {
        const loadDefaultAssistant = async () => {
            try {
                const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
                if (!apiBase) return;
                const res = await fetch(`${apiBase}/orchestrator/test/vapi`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'create_assistant',
                        config: {
                            name: 'Prismicx Default Web Assistant',
                            first_message: 'Hello! How can I help today?',
                            system_prompt: 'You are a helpful AI assistant for Prismicx. Be concise and professional.',
                            model_provider: 'openai',
                            model_name: 'gpt-4o',
                            voice_provider: '11labs',
                            voice_id: '21m00Tcm4TlvDq8ikWAM',
                        },
                    }),
                });
                if (!res.ok) return;
                const data = (await res.json()) as { success?: boolean; result?: { assistantId?: string } };
                const assistantId = data?.result?.assistantId;
                if (assistantId) setDefaultAssistantId(assistantId);
            } catch {
                // ignore
            }
        };

        loadDefaultAssistant();
    }, []);

    // 3. Handle Calling
    const toggleCall = async (candidate: Candidate) => {
        if (!vapiRef.current) {
            toast({
                variant: 'destructive',
                title: 'Configuration Missing',
                description: 'VAPI_PUBLIC_KEY is not configured.',
            });
            return;
        }

        if (!defaultAssistantId) {
            toast({
                variant: 'destructive',
                title: 'Configuration Missing',
                description: 'Vapi assistant is not ready yet. Please try again in a moment.',
            });
            return;
        }

        if (callStatus === 'active' || callStatus === 'loading') {
            vapiRef.current.stop();
            return;
        }

        try {
            setCallStatus('loading');
            setActiveCandidateId(candidate.id);

            // Inject context via variableValues
            const assistantOverrides = {
                variableValues: {
                    leadName: candidate.name || "User",
                    company: "Flow Hub",
                    repName: "Flow Hub Agent",
                    source: candidate.source,
                    notes: candidate.notes || "No additional notes.",
                    role: candidate.role || "User",
                }
            };

            await vapiRef.current.start(defaultAssistantId, assistantOverrides);
        } catch (err) {
            console.error(err);
            setCallStatus('idle');
            setActiveCandidateId(null);
        }
    };

    if (candidates.length === 0) {
        return null; // Don't show anything if no people were extracted
    }

    return (
        <Card className="mt-8 border-purple-500/30 bg-purple-500/5 overflow-hidden">
            <CardHeader className="pb-3 border-b border-purple-500/20 bg-purple-500/10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                        <Mic className="h-4 w-4 text-purple-400" />
                    </div>
                    <div>
                        <CardTitle className="text-lg text-purple-100">Web Calling Hub</CardTitle>
                        <CardDescription className="text-purple-300/70">
                            Found {candidates.length} {candidates.length === 1 ? 'person' : 'people'} in the workflow context. Place a browser voice call with each!
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {candidates.map((candidate) => (
                        <div
                            key={candidate.id}
                            className={`relative rounded-xl border p-4 transition-all ${activeCandidateId === candidate.id
                                    ? 'border-purple-500 bg-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                                    : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                                }`}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300 font-semibold border border-zinc-700">
                                        {candidate.name ? candidate.name.substring(0, 2).toUpperCase() : <User className="h-5 w-5" />}
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-sm text-zinc-100 truncate max-w-[120px]" title={candidate.name}>{candidate.name || 'Unknown User'}</h4>
                                        <p className="text-xs text-zinc-500">{candidate.role || 'No Role'}</p>
                                    </div>
                                </div>
                                <Badge variant="outline" className="text-[10px] bg-zinc-950 border-zinc-800 px-1.5 py-0">
                                    {candidate.source}
                                </Badge>
                            </div>

                            {candidate.notes && (
                                <div className="mb-4 text-xs text-zinc-400 line-clamp-2 italic border-l-2 border-zinc-700 pl-2">
                                    "{candidate.notes}"
                                </div>
                            )}

                            <Button
                                variant={activeCandidateId === candidate.id ? "destructive" : "default"}
                                size="sm"
                                className={`w-full ${activeCandidateId === candidate.id ? '' : 'bg-purple-600 hover:bg-purple-500 text-white'}`}
                                onClick={() => toggleCall(candidate)}
                                disabled={callStatus === 'loading' && activeCandidateId !== candidate.id}
                            >
                                {activeCandidateId === candidate.id ? (
                                    <>
                                        {callStatus === 'loading' ? (
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        ) : (
                                            <PhoneOff className="h-4 w-4 mr-2" />
                                        )}
                                        {callStatus === 'loading' ? 'Connecting...' : 'End Call'}
                                    </>
                                ) : (
                                    <>
                                        <Phone className="h-4 w-4 mr-2" />
                                        Place Web Call
                                    </>
                                )}
                            </Button>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
