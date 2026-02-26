import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

class LoginScreen extends StatelessWidget {
  void login() async {
    // Business logic inside UI layer (Violation)
    final response = await http.get(Uri.parse('https://api.example.com/login'));
    print(response.body);
  }

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: login,
      child: Text('Login'),
    );
  }
}
