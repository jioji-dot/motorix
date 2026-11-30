import 'package:flutter_test/flutter_test.dart';
import 'package:motorix_client/services/api_client.dart';

void main() {
  group('Dirección base de la API', () {
    test('una_direccion_completa_se_conserva', () {
      expect(ApiClient(baseUrl: 'http://localhost:3099/api').baseUrl, 'http://localhost:3099/api');
    });

    test('una_ruta_relativa_se_resuelve_contra_la_pagina_actual', () {
      final cliente = ApiClient(baseUrl: '/api', pageUrl: Uri.parse('https://motorix.onrender.com/clientes'));
      expect(cliente.baseUrl, 'https://motorix.onrender.com/api');
    });
  });
}
