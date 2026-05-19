package edu.sfsu.app.controller;

import edu.sfsu.app.model.Message;
import edu.sfsu.app.repository.MessageRepository;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
public class MessageController {
     private final MessageRepository messageRepository;

     public MessageController(MessageRepository messageRepository) {
          this.messageRepository = messageRepository;
     }

     @PostMapping("/sendMessage")
     public Map<String, Object> sendMessage(@RequestBody Map<String, String> body) {
          String userName = body.get("userName");
          String text = body.get("text");

          if (userName == null || userName.isBlank()) {
               return response(false, null, "Missing username");
          }

          if (text == null || text.isBlank()) {
               return response(false, null, "Please enter message");
          }

          Message message = new Message(userName, text);
          Message savedMessage = messageRepository.save(message);

          return response(true, savedMessage, null);
     }

     @GetMapping("/messages")
     public Map<String, Object> getMessages() {
          List<Message> messages = messageRepository.findAll();
          return response(true, messages, null);
     }

     private Map<String, Object> response(boolean status, Object data, String error) {
          Map<String, Object> result = new HashMap<>();

          result.put("status", status);
          result.put("data", data);
          result.put("error", error);

          return result;
     }

}
