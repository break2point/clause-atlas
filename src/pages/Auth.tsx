import { useSeo } from "../hooks/useSeo";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export function Auth() {
  useSeo({
    title: "Restricted Access Gate",
    description: "Level-5 operative authorization terminal.",
  });

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-sm border border-neutral-300 bg-white p-6 shadow-sm">
        <div className="mb-6 text-center">
          <div className="w-6 h-6 bg-red-600 mx-auto mb-3" />
          <h2 className="text-sm font-bold text-black tracking-widest uppercase">
            ACME_COMMAND_LOGIN
          </h2>
          <p className="text-[10px] text-red-600 font-bold mt-1 uppercase tracking-widest">
            TRESPASSERS WILL BE EXPUNGED
          </p>
        </div>

        <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
          <Input
            prefixLabel="AGENT_ID"
            placeholder="00-X-SHADOW"
            autoComplete="off"
            required
          />
          <Input
            type="password"
            prefixLabel="CIPHER"
            placeholder="••••••••••••"
            required
          />

          <div className="pt-2">
            <Button
              variant="danger"
              type="submit"
              className="w-full h-9 font-bold"
            >
              VERIFY_BIOMETRICS
            </Button>
          </div>
        </form>

        <div className="mt-6 pt-4 border-t border-neutral-100 text-center text-[10px] text-neutral-500">
          FAILED ATTEMPTS TRIGGER FACILITY FLUSH
        </div>
      </div>
    </div>
  );
}
