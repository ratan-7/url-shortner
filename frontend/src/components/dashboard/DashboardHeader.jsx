import { useContext } from "react";
import { Plus } from "lucide-react";
import AuthContext from "../../context/AuthContext";

function DashboardHeader() {
  const { user } = useContext(AuthContext);

  const firstName = user?.name?.trim().split(/\s+/)[0];

  const handleNewLink = () => {
    const input = document.getElementById("dashboard-url-input");

    if (input) {
      input.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      input.focus({ preventScroll: true });
    }
  };

  return (
    <div className="mb-8 flex items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-[-0.045em] text-primary sm:text-4xl">
          Dashboard
        </h1>

        <p className="mt-2 text-sm text-secondary">
          Welcome back{firstName ? `, ${firstName}` : ""}
        </p>
      </div>

      <button
        type="button"
        onClick={handleNewLink}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-85 sm:px-5"
      >
        <Plus size={17} strokeWidth={2} />
        New link
      </button>
    </div>
  );
}

export default DashboardHeader;