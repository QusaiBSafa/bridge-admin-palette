import { forwardRef, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

const RichTextEditor = forwardRef<ReactQuill, RichTextEditorProps>(
  ({ value = "", onChange, placeholder, className, disabled = false }, ref) => {
    const modules = {
      toolbar: [
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
        [{ 'font': [] }],
        [{ 'size': ['small', false, 'large', 'huge'] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'script': 'sub' }, { 'script': 'super' }],
        [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
        [{ 'direction': 'rtl' }],
        [{ 'align': [] }],
        ['blockquote', 'code-block'],
        ['link', 'image', 'video'],
        ['clean']
      ],
      clipboard: {
        matchVisual: false,
      }
    };

    const formats = [
      'header', 'font', 'size',
      'bold', 'italic', 'underline', 'strike',
      'color', 'background',
      'script',
      'list', 'bullet', 'indent',
      'direction', 'align',
      'blockquote', 'code-block',
      'link', 'image', 'video'
    ];

    useEffect(() => {
      // Add custom styles to document head
      const styleId = 'rich-text-editor-styles';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
          .rich-text-editor .ql-editor {
            min-height: 150px;
            font-family: inherit;
          }
          
          .rich-text-editor .ql-toolbar {
            border-top: 1px solid #e2e8f0;
            border-left: 1px solid #e2e8f0;
            border-right: 1px solid #e2e8f0;
            border-bottom: none;
            border-radius: 0.375rem 0.375rem 0 0;
          }
          
          .rich-text-editor .ql-container {
            border-bottom: 1px solid #e2e8f0;
            border-left: 1px solid #e2e8f0;
            border-right: 1px solid #e2e8f0;
            border-top: none;
            border-radius: 0 0 0.375rem 0.375rem;
            font-family: inherit;
          }
          
          .rich-text-editor .ql-editor.ql-blank::before {
            font-style: normal;
            color: #94a3b8;
          }
          
          .rich-text-editor .ql-toolbar .ql-picker-label {
            border: 1px solid transparent;
          }
          
          .rich-text-editor .ql-toolbar .ql-picker-label:hover {
            background-color: #f1f5f9;
          }
          
          .rich-text-editor .ql-toolbar button {
            border: 1px solid transparent;
            border-radius: 0.25rem;
          }
          
          .rich-text-editor .ql-toolbar button:hover {
            background-color: #f1f5f9;
          }
          
          .rich-text-editor .ql-toolbar button.ql-active {
            background-color: #3b82f6;
            color: white;
          }
        `;
        document.head.appendChild(style);
      }
    }, []);

    return (
      <div className={cn("rich-text-editor", className)}>
        <ReactQuill
          ref={ref}
          theme="snow"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={disabled}
          modules={modules}
          formats={formats}
          style={{
            backgroundColor: disabled ? '#f1f5f9' : 'white',
          }}
        />
      </div>
    );
  }
);

RichTextEditor.displayName = "RichTextEditor";

export { RichTextEditor };