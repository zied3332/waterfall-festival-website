import type {
  CreateFaqInput,
  Faq,
  UpdateFaqInput,
} from "../types/faq";

import { api } from "./api.service";

import { publicFaq } from "./public.service";
const ADMIN_FAQ_ENDPOINT = "/admin/faq";

export const faqService = {
  ...publicFaq,

  getAll() {
    return api.get<Faq[]>(ADMIN_FAQ_ENDPOINT);
  },

  getById(id: number) {
    return api.get<Faq>(
      `${ADMIN_FAQ_ENDPOINT}/${id}`,
    );
  },

  create(data: CreateFaqInput) {
    return api.post<Faq>(
      ADMIN_FAQ_ENDPOINT,
      data,
    );
  },

  update(
    id: number,
    data: UpdateFaqInput,
  ) {
    return api.patch<Faq>(
      `${ADMIN_FAQ_ENDPOINT}/${id}`,
      data,
    );
  },

  remove(id: number) {
    return api.delete<Faq>(
      `${ADMIN_FAQ_ENDPOINT}/${id}`,
    );
  },
};