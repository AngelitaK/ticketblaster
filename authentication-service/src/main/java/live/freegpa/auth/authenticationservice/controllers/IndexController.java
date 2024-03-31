package live.freegpa.auth.authenticationservice.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;

@Controller
public class IndexController {
    @GetMapping("/index")
    public String indexPage() {
        return "index";
    }

    @PostMapping("/verify")
    public HttpStatusCode verify(String string) {
        return HttpStatusCode.valueOf(418);
    }
}
