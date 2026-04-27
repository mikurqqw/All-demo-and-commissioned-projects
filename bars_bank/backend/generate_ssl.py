import trustme
ca = trustme.CA()
server_cert = ca.issue_cert("localhost", "127.0.0.1", "::1")
server_cert.cert_chain_pems[0].write_to_path("cert.pem")
server_cert.private_key_pem.write_to_path("key.pem")
print("✅ Файлы cert.pem и key.pem созданы!")