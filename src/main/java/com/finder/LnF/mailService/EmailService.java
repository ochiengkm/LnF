package com.finder.LnF.mailService;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class EmailService {
    private final JavaMailSender javaMailSender;
    private static final String SUBJECT = "LOST AND FOUND!";

    @Async
    public void sendFoundEmail(String recipientEmail, String recipientName) throws MessagingException {
        String body = "<html><body>"
                + "Dear " + recipientName + ",<br><br>"
                + "<p>Your lost document has been found. "
                + "Please login with your credentials to view the details.</p><br>"
                + "<p>Best Regards,<br>The LnF Team</p>"
                + "</body></html>";
        send(recipientEmail, body);
    }

    @Async
    public void sendFinderAlert(String finderEmail, String finderName) throws MessagingException {
        String body = "<html><body>"
                + "Dear " + finderName + ",<br><br>"
                + "<p>The owner of the document you uploaded has verified ownership. "
                + "Please login to view the details and coordinate pickup.</p><br>"
                + "<p>Best Regards,<br>The LnF Team</p>"
                + "</body></html>";
        send(finderEmail, body);
    }

    private void send(String to, String htmlBody) throws MessagingException {
        MimeMessage message = javaMailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);
        helper.setTo(to);
        helper.setSubject(SUBJECT);
        helper.setText(htmlBody, true);
        javaMailSender.send(message);
        log.info("Email sent to {}", to);
    }
}
