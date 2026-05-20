package edu.sfsu.app.controller;

import edu.sfsu.app.dto.ApiResponse;
import edu.sfsu.app.model.AuthToken;
import edu.sfsu.app.model.ChatRoom;
import edu.sfsu.app.model.Message;
import edu.sfsu.app.repository.AuthTokenRepository;
import edu.sfsu.app.repository.ChatRoomRepository;
import edu.sfsu.app.repository.MessageRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@RestController
public class ChatController {

    @Autowired
    private ChatRoomRepository chatRoomRepository;
    @Autowired
    private AuthTokenRepository authTokenRepository;
    @Autowired
    private MessageRepository messageRepository;

    public record CreateRoomDto(String roomName) {
    }

    private AuthToken checkAuth(HttpServletRequest parsedRequest) {
        if (parsedRequest.getCookies() == null || parsedRequest.getCookies().length == 0) {
            return null;
        }

        String token = Arrays.stream(parsedRequest.getCookies())
                .filter(cookie -> cookie.getName().equals("auth"))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);

        if (token == null) {
            return null;
        }

        return authTokenRepository.findByToken(token).orElse(null);
    }

    @PostMapping("/createRoom")
    public ResponseEntity<ApiResponse<ChatRoom>> createRoom(
            @RequestBody CreateRoomDto createRoomDto,
            HttpServletRequest parsedRequest) {

        AuthToken authToken = checkAuth(parsedRequest);
        if (authToken == null) {
            return ResponseEntity.ok(new ApiResponse<>(false, null, "Not logged in"));
        }

        String normalizedName = createRoomDto.roomName().toLowerCase().replaceAll("\\s+", "");
        Optional<ChatRoom> optionalChatRoom = chatRoomRepository.findByNormalizedRoomName
                (normalizedName);
        if (optionalChatRoom.isPresent()) {
            return ResponseEntity.ok(new ApiResponse<>(false, null, "Room already exists"));
        }

        ChatRoom chatRoom = new ChatRoom();
        chatRoom.setRoomName(createRoomDto.roomName());
        chatRoom.setNormalizedRoomName(normalizedName);
        chatRoomRepository.save(chatRoom);

        return ResponseEntity.ok(new ApiResponse<>(true, chatRoom, null));
    }

    @GetMapping("/listRooms")
    public ResponseEntity<ApiResponse<List<ChatRoom>>>
    getAllRooms(HttpServletRequest parsedRequest){
        AuthToken authToken = checkAuth(parsedRequest);
        if (authToken == null) {
            return ResponseEntity.ok(new ApiResponse<>(false, null, "Not logged in"));
        }

        List<ChatRoom> chatRooms = chatRoomRepository.findAll();
        return ResponseEntity.ok(new ApiResponse<>(true, chatRooms, null));
    }

    public record SendMessageDto(String roomName, String message){}

    @PostMapping("/sendMessage")
    public ResponseEntity<ApiResponse<Message>> sendMessage(
            @RequestBody SendMessageDto sendMessageDto,
            HttpServletRequest parsedRequest) {
        AuthToken authToken = checkAuth(parsedRequest);
        if (authToken == null) {
            return ResponseEntity.ok(new ApiResponse<>(false, null, "Not logged in"));
        }
        var message = new Message();
        message.setText(sendMessageDto.message);
        message.setRoomName(sendMessageDto.roomName);
        message.setUserName(authToken.getUserName());
        messageRepository.save(message);
        return ResponseEntity.ok(new ApiResponse<>(true, message, "Message sent"));
    }

    @PostMapping("/getMessages")
    public ResponseEntity<ApiResponse<List<Message>>> getMessages(
            @RequestBody String roomName,
            HttpServletRequest parsedRequest) {
        AuthToken authToken = checkAuth(parsedRequest);
        if (authToken == null) {
            return ResponseEntity.ok(new ApiResponse<>(false, null, "Not logged in"));
        }
        List<Message> messages = messageRepository.findAllByOrderByCreatedAtDesc();
        return ResponseEntity.ok(new ApiResponse<>(true, messages, null));
    }
}