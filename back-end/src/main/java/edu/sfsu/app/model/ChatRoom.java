package edu.sfsu.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "chatroom")
public class ChatRoom {

    @Id
    private String id;
    private String roomName;
    @Indexed(unique = true) // just makes it go faster
    private String normalizedRoomName;

    public String getNormalizedRoomName() {
        return normalizedRoomName;
    }

    public void setNormalizedRoomName(String normalizedRoomName) {
        this.normalizedRoomName = normalizedRoomName;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getRoomName() {
        return roomName;
    }

    public void setRoomName(String roomName) {
        this.roomName = roomName;
    }
}