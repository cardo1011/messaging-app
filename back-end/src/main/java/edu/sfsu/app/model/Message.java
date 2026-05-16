package edu.sfsu.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document("messages")
public class Message {
    @Id
    private String id;

    private String userName;
    private String text;
    private Instant createdAt;

    public Message() {}

    public Message(String userName, String text){
        this.userName = userName;
        this.text = text;
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }

    public String getuserName() { return userName; }

    public String getText() { return text; }

    public Instant getCreatedAt(){ return createdAt; }

    public void setId(String id) { this.id = id; }

    public void setUserName(String userName) { this.userName = userName; }

    public void setText(String text) { this.text = text; }

    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
