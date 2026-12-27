package br.com.concursoti.flashcards.dto;

/** Projection for the daily queue. No answers, attachments or review histories. */
public interface CardTiming {
  Long getTopicId();
  String getState();
}
