"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import {
  Settings,
  LogOut,
  User,
  Shield,
  KeyRound,
  Eye,
  EyeOff,
  Loader2,
  Check,
  X,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useApiKeys,
  useUpdateApiKey,
  type LlmProvider,
} from "@/hooks/use-api-keys";

function ApiKeyInput({
  label,
  description,
  getKeyUrl,
  getKeyLabel,
  hasKey,
  keyHint,
  fieldName,
}: {
  label: string;
  description: string;
  getKeyUrl: string;
  getKeyLabel: string;
  hasKey: boolean;
  keyHint: string | null;
  fieldName: "anthropicApiKey" | "openaiApiKey";
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [showValue, setShowValue] = useState(false);
  const updateMutation = useUpdateApiKey();

  const handleSave = () => {
    if (!value.trim()) return;
    updateMutation.mutate(
      { [fieldName]: value.trim() },
      {
        onSuccess: () => {
          setEditing(false);
          setValue("");
          setShowValue(false);
        },
      }
    );
  };

  const handleRemove = () => {
    updateMutation.mutate(
      { [fieldName]: null },
      {
        onSuccess: () => {
          setEditing(false);
          setValue("");
        },
      }
    );
  };

  const handleCancel = () => {
    setEditing(false);
    setValue("");
    setShowValue(false);
  };

  return (
    <div className="rounded-md bg-zinc-800/50 px-4 py-3">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-zinc-200">{label}</p>
            {hasKey ? (
              <span className="rounded-full bg-sentinel-green/10 px-2 py-0.5 text-[10px] font-medium text-sentinel-green">
                Active
              </span>
            ) : (
              <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-400">
                Not set
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">{description}</p>
          {hasKey && keyHint && !editing && (
            <p className="mt-1.5 font-mono text-xs text-zinc-400">
              {keyHint}
            </p>
          )}
        </div>
        {!editing && (
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 text-xs text-zinc-400 hover:text-zinc-200"
            onClick={() => setEditing(true)}
          >
            {hasKey ? "Change" : "Add key"}
          </Button>
        )}
      </div>

      {editing && (
        <div className="mt-3 space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                type={showValue ? "text" : "password"}
                placeholder="Paste your API key..."
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="border-zinc-700 bg-zinc-900 pr-9 font-mono text-sm text-white placeholder:text-zinc-600"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                  if (e.key === "Escape") handleCancel();
                }}
              />
              <button
                type="button"
                onClick={() => setShowValue(!showValue)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
              >
                {showValue ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!value.trim() || updateMutation.isPending}
              className="bg-sentinel-blue hover:bg-sentinel-blue/90"
            >
              {updateMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCancel}
              className="text-zinc-400 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <a
              href={getKeyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-sentinel-blue hover:underline"
            >
              {getKeyLabel}
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
            {hasKey && (
              <button
                onClick={handleRemove}
                disabled={updateMutation.isPending}
                className="text-[11px] text-red-400 hover:text-red-300 hover:underline"
              >
                Remove key
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function LlmProviderToggle({
  current,
  hasAnthropicKey,
  hasOpenaiKey,
}: {
  current: LlmProvider;
  hasAnthropicKey: boolean;
  hasOpenaiKey: boolean;
}) {
  const updateMutation = useUpdateApiKey();

  const options: { value: LlmProvider; label: string; model: string }[] = [
    { value: "anthropic", label: "Anthropic", model: "Claude Sonnet" },
    { value: "openai", label: "OpenAI", model: "GPT-4o" },
  ];

  const handleChange = (provider: LlmProvider) => {
    if (provider === current) return;
    updateMutation.mutate({ llmProvider: provider });
  };

  const missingKey =
    (current === "anthropic" && !hasAnthropicKey) ||
    (current === "openai" && !hasOpenaiKey);

  return (
    <div className="rounded-md bg-zinc-800/50 px-4 py-3">
      <p className="text-sm font-medium text-zinc-200">LLM Provider</p>
      <p className="mt-0.5 text-xs text-zinc-500">
        Choose which AI model powers your analyses
      </p>
      <div className="mt-3 flex gap-2">
        {options.map((opt) => {
          const isActive = current === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => handleChange(opt.value)}
              disabled={updateMutation.isPending}
              className={`flex-1 rounded-md border px-3 py-2.5 text-left transition-colors ${
                isActive
                  ? "border-sentinel-blue bg-sentinel-blue/10 text-zinc-100"
                  : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300"
              }`}
            >
              <p className="text-sm font-medium">{opt.label}</p>
              <p className="mt-0.5 text-[11px] text-zinc-500">{opt.model}</p>
            </button>
          );
        })}
      </div>
      {missingKey && (
        <p className="mt-2 text-[11px] text-amber-400">
          Add your {current === "openai" ? "OpenAI" : "Anthropic"} API key above
          to use this provider
        </p>
      )}
    </div>
  );
}

export default function SettingsPage() {
  const [signingOut, setSigningOut] = useState(false);
  const { data: apiKeys, isLoading: keysLoading } = useApiKeys();

  return (
    <div className="page-enter flex-1 space-y-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-sentinel-blue" />
          <h1 className="text-2xl font-bold text-zinc-100">Settings</h1>
        </div>
        <p className="mt-1 text-sm text-zinc-500">
          Manage your account and preferences.
        </p>
      </div>

      {/* API Keys section */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-zinc-400" />
          <h2 className="text-sm font-semibold text-zinc-200">API Keys</h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Your keys are encrypted at rest and only used for your requests.
        </p>

        {keysLoading ? (
          <div className="mt-4 flex items-center gap-2 text-sm text-zinc-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading...
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <ApiKeyInput
              label="Anthropic API Key"
              description="Required when using Claude as your LLM provider"
              getKeyUrl="https://console.anthropic.com/settings/keys"
              getKeyLabel="Get your key at console.anthropic.com"
              hasKey={apiKeys?.hasAnthropicKey ?? false}
              keyHint={apiKeys?.anthropicKeyHint ?? null}
              fieldName="anthropicApiKey"
            />
            <ApiKeyInput
              label="OpenAI API Key"
              description="Required when using GPT-4o as your LLM provider"
              getKeyUrl="https://platform.openai.com/api-keys"
              getKeyLabel="Get your key at platform.openai.com"
              hasKey={apiKeys?.hasOpenaiKey ?? false}
              keyHint={apiKeys?.openaiKeyHint ?? null}
              fieldName="openaiApiKey"
            />
            <LlmProviderToggle
              current={apiKeys?.llmProvider ?? "anthropic"}
              hasAnthropicKey={apiKeys?.hasAnthropicKey ?? false}
              hasOpenaiKey={apiKeys?.hasOpenaiKey ?? false}
            />
          </div>
        )}
      </div>

      {/* Account section */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-zinc-400" />
          <h2 className="text-sm font-semibold text-zinc-200">Account</h2>
        </div>
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between rounded-md bg-zinc-800/50 px-4 py-3">
            <div>
              <p className="text-sm text-zinc-300">Sign out</p>
              <p className="text-xs text-zinc-500">
                End your current session
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="btn-press text-red-400 hover:bg-red-500/10 hover:text-red-300"
              disabled={signingOut}
              onClick={() => {
                setSigningOut(true);
                signOut({ callbackUrl: "/login" });
              }}
            >
              <LogOut className="mr-1.5 h-3.5 w-3.5" />
              {signingOut ? "Signing out..." : "Sign out"}
            </Button>
          </div>
        </div>
      </div>

      {/* About section */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-zinc-400" />
          <h2 className="text-sm font-semibold text-zinc-200">About</h2>
        </div>
        <div className="mt-4 space-y-2">
          <p className="text-xs leading-relaxed text-zinc-500">
            Sentinel is an AI-powered investment research assistant. All AI
            analyses are for informational purposes only and should not be
            considered financial advice.
          </p>
          <p className="text-[10px] text-zinc-600">
            Built with Next.js, Claude AI, GPT-4o, and Tailwind CSS
          </p>
        </div>
      </div>
    </div>
  );
}
