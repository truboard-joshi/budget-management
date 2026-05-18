import { useState, useCallback, useMemo } from "react";
import { Card, Button, Input } from "../../../layouts/tailwind/common";
import { Trash2, Plus, RotateCcw, AlertCircle } from "lucide-react";
import { GenerationSubtype } from "../services/dataTypes";

interface BudgetSettingsComponentProps {
  settingsSubtypes: GenerationSubtype[];
  clientSlug?: string;
  loadingSubtypes?: boolean;
  savingChanges?: boolean;
  onSaveChanges: (addLabels: string[], deleteIds: string[]) => void;
}

type SettingsCategory = "Generation";

const SETTINGS_CATEGORIES: SettingsCategory[] = ["Generation"];

export function BudgetSettingsComponent({
  settingsSubtypes,
  savingChanges,
  onSaveChanges,
}: BudgetSettingsComponentProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<SettingsCategory>("Generation");
  const [newSubtype, setNewSubtype] = useState<string>("");
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
  const [addedSubtypes, setAddedSubtypes] = useState<
    Array<{ id: string; label: string }>
  >([]);

  const handleAddSubtype = useCallback(() => {
    if (newSubtype.trim()) {
      const tempId = `new-${Date.now()}`;
      setAddedSubtypes((prev) => [
        ...prev,
        { id: tempId, label: newSubtype.trim() },
      ]);
      setNewSubtype("");
    }
  }, [newSubtype]);

  const handleMarkForDelete = useCallback(
    (id: string) => {
      // If it's a locally added (unsaved) item, just remove it from addedSubtypes
      if (id.startsWith("new-")) {
        setAddedSubtypes((prev) => prev.filter((s) => s.id !== id));
        return;
      }
      const updated = new Set(deletedIds);
      updated.add(id);
      setDeletedIds(updated);
    },
    [deletedIds],
  );

  const handleUndoDelete = useCallback(
    (id: string) => {
      const updated = new Set(deletedIds);
      updated.delete(id);
      setDeletedIds(updated);
    },
    [deletedIds],
  );

  const handleSaveChanges = useCallback(() => {
    const addLabels = addedSubtypes.map((s) => s.label);
    const deleteIdList = Array.from(deletedIds);
    onSaveChanges(addLabels, deleteIdList);
    setDeletedIds(new Set());
    setAddedSubtypes([]);
  }, [deletedIds, addedSubtypes, onSaveChanges]);

  const handleCancelChanges = useCallback(() => {
    setDeletedIds(new Set());
    setAddedSubtypes([]);
  }, []);

  const displaySubtypes = useMemo(() => {
    const base = selectedCategory === "Generation" ? settingsSubtypes : [];
    return [
      ...base,
      ...addedSubtypes.map((s) => ({
        ...s,
        client_uuid: "",
        description: "",
        is_default: false,
        created_at: "",
      })),
    ];
  }, [selectedCategory, settingsSubtypes, addedSubtypes]);

  const pendingChangesCount = useMemo(() => {
    return deletedIds.size + addedSubtypes.length;
  }, [deletedIds, addedSubtypes]);

  return (
    <Card className="flex flex-col overflow-hidden self-start w-fit">
      {/* Header - full width at top */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-100">
        <h3 className="text-base font-semibold text-gray-900">
          Budget Subtypes
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Manage subtypes available under each budget category. Deletions are
          highlighted until you save.
        </p>
      </div>

      <div className="flex gap-0">
        {/* Sidebar with categories */}
        <div className="w-36 border-r border-gray-200">
          <div className="py-2 space-y-0">
            {SETTINGS_CATEGORIES.map((category) => (
              <Button
                key={category}
                color={selectedCategory === category ? "primary" : undefined}
                variant={selectedCategory === category ? "filled" : "ghost"}
                size="sm"
                className="w-full text-left justify-between px-4 py-2 text-sm font-medium"
                onClick={() => setSelectedCategory(category)}
              >
                <span>{category}</span>
                {selectedCategory === category && (
                  <span className="text-green-400 text-base leading-none">
                    &bull;
                  </span>
                )}
              </Button>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="w-[600px] flex flex-col border-r border-gray-100">
          <div className="flex flex-col p-4 gap-3">
            {/* Subtypes list */}
            <div className="space-y-1.5 min-h-[40px]">
              {displaySubtypes.length > 0 ? (
                displaySubtypes.map((subtype, index) => {
                  const isMarkedForDeletion = deletedIds.has(subtype.id);
                  const isNew = subtype.id.startsWith("new-");
                  return (
                    <div
                      key={subtype.id || index}
                      className={`flex items-center justify-between px-3 py-2 rounded border text-sm transition-colors ${
                        isMarkedForDeletion
                          ? "bg-red-50 border-red-200"
                          : "bg-white border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {
                        <div className="flex-1 flex items-center gap-2">
                          <span className="text-gray-400 text-sm w-5">
                            {index + 1}.
                          </span>
                          <span
                            className={`font-medium ${
                              isMarkedForDeletion
                                ? "text-red-600 line-through"
                                : "text-gray-800"
                            }`}
                          >
                            {subtype.label}
                          </span>
                          {isNew && !isMarkedForDeletion && (
                            <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-teal-100 text-teal-700 uppercase tracking-wide">
                              New
                            </span>
                          )}
                          {isMarkedForDeletion && (
                            <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-600 uppercase tracking-wide">
                              Will be removed
                            </span>
                          )}
                        </div>
                      }

                      <div className="flex gap-1 items-center flex-shrink-0">
                        {isMarkedForDeletion ? (
                          <button
                            onClick={() => handleUndoDelete(subtype.id)}
                            className="p-1 text-red-500 hover:text-red-700 hover:bg-red-100 rounded transition-colors"
                            title="Undo delete"
                          >
                            <RotateCcw size={14} />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleMarkForDelete(subtype.id)}
                            className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-4 text-gray-400 text-sm">
                  No subtypes available for {selectedCategory}.
                </div>
              )}
            </div>

            {/* Add new subtype */}
            <div className="flex gap-2 border-t border-gray-100 pt-2 flex-shrink-0">
              <Input
                placeholder={`Add subtype to ${selectedCategory}...`}
                value={newSubtype}
                onChange={(e) => setNewSubtype(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleAddSubtype();
                  }
                }}
                className="flex-1 h-8 text-sm"
              />
              <Button
                color="primary"
                size="sm"
                className="h-8 text-sm px-3 flex items-center gap-1 flex-shrink-0"
                onClick={handleAddSubtype}
                disabled={!newSubtype.trim()}
              >
                <Plus size={13} />
                Add
              </Button>
            </div>

            {/* Pending changes bar */}
            {pendingChangesCount > 0 && (
              <div className="flex items-center justify-between px-3 py-2 rounded border border-gray-200 bg-white flex-shrink-0 gap-2">
                <div className="flex items-center gap-1.5 text-sm text-gray-600">
                  <AlertCircle size={14} className="text-blue-500" />
                  <span>
                    Pending changes:{" "}
                    {addedSubtypes.length > 0 && (
                      <>
                        <span className="font-semibold text-gray-800">
                          {addedSubtypes.length}
                        </span>{" "}
                        to add
                        {deletedIds.size > 0 ? ", " : "."}
                      </>
                    )}
                    {deletedIds.size > 0 && (
                      <>
                        <span className="font-semibold text-gray-800">
                          {deletedIds.size}
                        </span>{" "}
                        to remove.
                      </>
                    )}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    color="secondary"
                    size="sm"
                    className="whitespace-nowrap flex-shrink-0 h-7 text-xs px-3"
                    onClick={handleCancelChanges}
                  >
                    Cancel
                  </Button>
                  <Button
                    color="primary"
                    size="sm"
                    className="whitespace-nowrap flex-shrink-0 h-7 text-xs px-3"
                    onClick={handleSaveChanges}
                    disabled={savingChanges}
                  >
                    {savingChanges ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
