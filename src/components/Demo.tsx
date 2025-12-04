import { useEffect, useRef, useState } from "react";
import JSONEditor from "jsoneditor";
import "jsoneditor/dist/jsoneditor.css";
import CssFileInput from "./CssFileInput";
import { Preview } from "@saasbase-io/elements/react";
import type { ICustomizations } from "@saasbase-io/elements";
import { Button } from "./Button";
import { ApiClient } from "../services";

export default function DemoComponent() {
  const api = useRef(new ApiClient()).current;
  const editorRef = useRef<HTMLDivElement>(null);
  const jsonEditor = useRef<JSONEditor | null>(null);

  const [customizations] = useState<ICustomizations>({
    byType: {},
    config: {
      font: "font-geist",
    },
  });

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [renderSpec, setRenderSpec] = useState<any>(null);
  const [views, setViews] = useState<{ id: string }[]>([]);
  const [selectedViewId, setSelectedViewId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newPageId, setNewPageId] = useState("");

  useEffect(() => {
    if (editorRef.current && !jsonEditor.current) {
      jsonEditor.current = new JSONEditor(editorRef.current, {
        mode: "code",
        onChange: () => {
          try {
            const updated = jsonEditor.current?.get();
            setRenderSpec(updated);
            setDirty(true);
          } catch (err) {
            console.error("Invalid JSON:", err);
          }
        },
      });
    }

    getAllViews();
  }, []);

  useEffect(() => {
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }, [theme]);

  async function getAllViews() {
    try {
      const res = await api.getAll<any>("views");
      //@ts-ignore
      const items = res?.items ?? [];
      setViews(items);
      if (items.length > 0) {
        setSelectedViewId(items[0].id);
        loadView(items[0].id);
      }
    } catch (err) {
      console.error("Failed to load views:", err);
    }
  }

  async function loadView(id: string) {
    setLoading(true);
    try {
      const res = await api.getById<any>("views", id);
      const spec = { root_container: res.view.root_container };
      setRenderSpec(spec);
      jsonEditor.current?.set(spec);
      setDirty(false);
      setCreating(false);
    } catch (err) {
      console.error("Failed to load view:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate() {
    if (!selectedViewId || !renderSpec || !dirty) return;
    try {
      await api.update("views", selectedViewId, { ...renderSpec });
      setDirty(false);
      alert("View updated successfully!");
    } catch {
      alert("Update failed");
    }
  }

  async function handleDelete() {
    if (!selectedViewId) return;
    if (!confirm("Are you sure you want to delete this view?")) return;
    try {
      await api.delete("views", selectedViewId);
      alert("View deleted successfully!");
      window.location.reload();
    } catch {
      alert("Delete failed");
    }
  }

  function handleCreate() {
    setCreating(true);
    setDirty(true);
    setNewPageId("");
    setSelectedViewId(null);

    const blankSpec = {
      root_container: {
        class: "",
        element_type: "",
        id: "",
        properties: {},
        style: {},
      },
    };
    setRenderSpec(blankSpec);
    jsonEditor.current?.set(blankSpec);
  }

  async function handleSaveNew() {
    if (!renderSpec || !newPageId.trim()) {
      alert("Page ID is required!");
      return;
    }

    try {
      const payload = { id: newPageId.trim(), ...renderSpec };
      const created = await api.create("views", payload);
      alert("View created successfully!");
      setCreating(false);
      setDirty(false);
      await getAllViews();
      //@ts-ignore
      setSelectedViewId(created!.view.id);
      //@ts-ignore
      await loadView(created.view.id);
    } catch {
      alert("Create failed");
    }
  }

  async function handleCancelCreate() {
    setCreating(false);
    setDirty(false);
    setNewPageId("");
    if (views.length > 0) {
      setSelectedViewId(views[0].id);
      await loadView(views[0].id);
    }
  }

  return (
    <div className="demo-container">
      {/* Left side */}
      <div className="demo-left">
        {/* Pages */}
        <div className="demo-field">
          <label className="text">Pages:</label>
          <select
            className="input"
            disabled={creating}
            value={selectedViewId ?? ""}
            onChange={(e) => {
              setSelectedViewId(e.target.value);
              loadView(e.target.value);
            }}
          >
            {views.map((v) => (
              <option key={v.id} value={v.id}>
                {v.id}
              </option>
            ))}
          </select>
        </div>

        {/* Theme */}
        <div className="demo-field">
          <label className="text">Theme:</label>
          <select
            className="input"
            value={theme}
            onChange={(e) => setTheme(e.target.value as "light" | "dark")}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>

        {/* CSS Import */}
        <div className="demo-field">
          <span>Import custom CSS:</span>
          <CssFileInput />
        </div>

        {/* Page ID input */}
        {creating && (
          <div className="demo-field">
            <label className="text">Page ID:</label>
            <input
              className="input"
              value={newPageId}
              onChange={(e) => setNewPageId(e.target.value)}
            />
          </div>
        )}

        {/* Buttons + JSONEditor */}
        <div className="demo-editor-section">
          <div className="demo-buttons">
            {creating ? (
              <>
                <Button
                  disabled={!dirty || !newPageId.trim()}
                  onClick={handleSaveNew}
                >
                  Save
                </Button>
                <Button variant="secondary" onClick={handleCancelCreate}>
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button onClick={handleCreate}>Create a new page</Button>
                <Button
                  variant="secondary"
                  disabled={!dirty}
                  onClick={handleUpdate}
                >
                  Save
                </Button>
                <Button
                  variant="destructive"
                  disabled={!selectedViewId}
                  onClick={handleDelete}
                >
                  Delete
                </Button>
              </>
            )}
          </div>
          <div className="demo-editor" ref={editorRef} />
        </div>
      </div>

      {/* Right side */}
      <div className="demo-right">
        {loading ? (
          <div className="demo-loading">Loading...</div>
        ) : (
          <div className="sb-right-side">
            <Preview
              loading={loading}
              renderSpec={renderSpec}
              customizations={customizations}
            />
          </div>
        )}
      </div>
    </div>
  );
}
