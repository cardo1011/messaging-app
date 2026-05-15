package edu.sfsu.app.repository;

import edu.sfsu.app.model.ChatRoom;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ChatRoomRepository extends MongoRepository<ChatRoom, String> {
    //0 or 1
    Optional<ChatRoom> findByNormalizedRoomName(String normalizedRoomName);
}
