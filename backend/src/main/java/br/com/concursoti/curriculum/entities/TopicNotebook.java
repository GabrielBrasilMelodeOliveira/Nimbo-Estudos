package br.com.concursoti.curriculum.entities;

import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(name = "topic_notebooks")
public class TopicNotebook {

  @Id
  public Long topicId;

  @MapsId
  @ManyToOne(optional = false, fetch = FetchType.LAZY)
  @JoinColumn(name = "topic_id")
  @OnDelete(action = OnDeleteAction.CASCADE)
  public Topic topic;

  @Column(nullable = false, columnDefinition = "text")
  public String content;

  @Version
  public Long revision;
}
