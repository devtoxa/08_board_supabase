"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { PostFormState } from "../actions/post";
import {
  ACCEPT_ATTR,
  CATEGORIES,
  MAX_ATTACHMENTS,
  formatFileSize,
  type Category,
} from "../lib/board";
import type { AttachmentRow } from "../lib/supabase/types";

type DefaultValues = {
  id: string;
  category: Category;
  title: string;
  content: string;
  attachments: AttachmentRow[];
};

type Props = {
  action: (state: PostFormState, formData: FormData) => Promise<PostFormState>;
  isAdmin: boolean;
  defaultValues?: DefaultValues;
};

export function PostForm({ action, isAdmin, defaultValues }: Props) {
  const [state, formAction, pending] = useActionState<PostFormState, FormData>(
    action,
    {},
  );

  const isEdit = Boolean(defaultValues?.id);
  const cancelHref = isEdit ? `/board/${defaultValues?.id}` : "/board";
  const categories = CATEGORIES.filter(
    (category) => category.value !== "notice" || isAdmin,
  );

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {state.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      {isEdit && defaultValues && (
        <input type="hidden" name="id" value={defaultValues.id} />
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="category"
          className="block text-sm font-medium text-slate-700"
        >
          카테고리
        </label>
        <select
          id="category"
          name="category"
          defaultValue={defaultValues?.category ?? "free"}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 sm:w-56"
        >
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
        {!isAdmin && (
          <p className="text-xs text-slate-400">
            공지는 관리자만 작성할 수 있습니다.
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="title"
          className="block text-sm font-medium text-slate-700"
        >
          제목
        </label>
        <input
          id="title"
          type="text"
          name="title"
          defaultValue={defaultValues?.title}
          required
          maxLength={120}
          placeholder="제목을 입력하세요"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="content"
          className="block text-sm font-medium text-slate-700"
        >
          내용
        </label>
        <textarea
          id="content"
          name="content"
          defaultValue={defaultValues?.content}
          required
          rows={12}
          placeholder="내용을 입력하세요"
          className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
        />
      </div>

      {defaultValues && defaultValues.attachments.length > 0 && (
        <fieldset className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <legend className="px-1 text-sm font-medium text-slate-700">
            기존 첨부파일
          </legend>
          {defaultValues.attachments.map((file) => (
            <label
              key={file.id}
              className="flex items-center gap-2 text-sm text-slate-600"
            >
              <input
                type="checkbox"
                name="removeAttachmentIds"
                value={file.id}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span className="truncate">{file.file_name}</span>
              <span className="text-xs text-slate-400">
                ({formatFileSize(file.size_bytes)})
              </span>
              <span className="ml-auto text-xs text-red-500">삭제</span>
            </label>
          ))}
        </fieldset>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="files"
          className="block text-sm font-medium text-slate-700"
        >
          첨부파일 {isEdit ? "추가" : ""}
        </label>
        <input
          id="files"
          type="file"
          name="files"
          multiple
          accept={ACCEPT_ATTR}
          className="block w-full text-sm text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
        />
        <p className="text-xs text-slate-400">
          이미지 · PDF · TXT · ZIP / 파일당 5MB / 최대 {MAX_ATTACHMENTS}개
        </p>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
        <Link
          href={cancelHref}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          취소
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {pending ? "저장 중..." : isEdit ? "수정하기" : "등록하기"}
        </button>
      </div>
    </form>
  );
}
