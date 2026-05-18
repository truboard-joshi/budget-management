import { useEffect, useRef, useState, useCallback } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
// import SunEditor from "suneditor-react";
// import "suneditor/dist/css/suneditor.min.css";
import { useDispatch, useSelector } from "react-redux";
import { selectReportMode, selectSettingsLoaders } from "../../../modules/settings/services/selectors";
import { setReportErrorState } from "../../../modules/settings/services/actions";
import { REMARKS_MAX_LENGTH } from "../../../utils/constants";
import "./TextareaStyles.css";

interface RemarksTextInputProps {
  id: string;
  placeholder?: string;
}

// const setOptions = {
//   buttonList: [],
//   resizingBar: false,
//   // defaultTag: "span",
//   minHeight: "4vh",
//   borderTopLeftRadius: "40px",
//   font: ["Open Sans"],
//   value: "",
//   attributes: {
//     id: "remarks-suneditor",
//   },
// };

const quillModules = {
  toolbar: false,
  clipboard: { matchVisual: false },
};

// const defaultStyle = "font-family: 'Open Sans', sans-serif; font-size: 12px; padding: 4px; border:none; font-weight:600; transition: all 0.3s ease-in-out;";

const quillFormats = [
  "bold",
  "italic",
  "underline",
  "strike",
  "color",
  "background",
  "size",
  "font",
  "align",
  "direction",
  "indent",
  "list",
  "bullet",
  "link",
  "image",
  "blockquote",
  "code-block",
  "header",
  "script",
];

const RemarksTextInput = ({ id, placeholder = "Enter your remarks" }: RemarksTextInputProps) => {
  const dispatch = useDispatch();

  //#region [state]
  const [value, setValue] = useState<string>("");
  const [error, setError] = useState<string>("");
  //#endregion

  const quillRef = useRef<ReactQuill | null>(null);

  const isReportModeClicked = useSelector(selectReportMode);
  const settingLoader = useSelector(selectSettingsLoaders);

  const handleTextChange = useCallback(() => {
    const quill = quillRef.current?.getEditor();
    if (!quill) return;

    const plainText = quill.getText().trim();

    if (plainText.length > REMARKS_MAX_LENGTH) {
      quill.deleteText(REMARKS_MAX_LENGTH, plainText.length);
      setError(`Maximum ${REMARKS_MAX_LENGTH} characters allowed.`);
      dispatch(setReportErrorState({ id, hasError: true }));
    } else {
      setError("");
      dispatch(setReportErrorState({ id, hasError: false }));
    }

    setValue(quill.root.innerHTML);
  }, [id, dispatch]);

  useEffect(() => {
    const quill = quillRef.current?.getEditor();
    if (!quill) return;

    quill.on("text-change", handleTextChange);
    return () => {
      quill.off("text-change", handleTextChange);
    };
  }, [handleTextChange]);

  useEffect(() => {
    if (!isReportModeClicked && !settingLoader.reportDownload) {
      setValue("");
      setError("");
      dispatch(setReportErrorState({ id, hasError: false }));
    }
  }, [isReportModeClicked, settingLoader.reportDownload, id, dispatch]);

  const showEditor = !(settingLoader.reportDownload && !value.trim());
  if (!showEditor) return null;

  return (
    <>
      <ReactQuill
        ref={quillRef}
        theme='snow'
        placeholder={placeholder}
        value={value}
        onChange={setValue}
        modules={quillModules}
        formats={quillFormats}
        readOnly={false}
        className={`custom-quill-editor ${error ? "error-border" : ""} ${isReportModeClicked ? "block" : "hidden"}`}
      />

      {error && <p className='text-red-500 font-semibold text-sm m-0.5'>{error}</p>}

      {/* <SunEditor
        hideToolbar
        placeholder={placeholder}
        autoFocus={isFocused}
        setDefaultStyle={defaultStyle}
        setOptions={setOptions}
        defaultValue={value}
        onBlur={() => setIsFocused(false)}
        onFocus={() => setIsFocused(true)}
        hide={isReportModeClicked === undefined ? true : !isReportModeClicked}
        setContents={value}
        onChange={handleEditorChange}
      /> */}
    </>
  );
};

export default RemarksTextInput;
