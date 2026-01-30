async function testDirectUpload() {
  console.log('🚀 Testing Direct Product Upload...');
  
  // Step 1: Authenticate
  console.log('🔐 Step 1: Authenticating...');
  const authResponse = await fetch('http://localhost:8787/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@ziro.local',
      password: 'admin123'
    })
  });
  
  const authData = await authResponse.json();
  const token = authData.data.accessToken;
  console.log('✅ Authenticated successfully');
  
  // Step 2: Inject mock token
  console.log('🔧 Step 2: Injecting mock token...');
  const mockResponse = await fetch('http://localhost:8787/api/marketplace/mercadolibre/mock-token', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'X-Tenant-ID': 'test-org',
      'Content-Type': 'application/json'
    }
  });
  
  const mockData = await mockResponse.json();
  console.log('📊 Mock token response:', mockData);
  
  // Step 3: Upload product
  console.log('📦 Step 3: Uploading product...');
  const uploadResponse = await fetch('http://localhost:8787/api/marketplace/mercadolibre/upload-product', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'X-Tenant-ID': 'test-org',
      'Content-Type': 'application/json'
    }
  });
  
  const uploadData = await uploadResponse.json();
  console.log('🎉 Upload result:', JSON.stringify(uploadData, null, 2));
}

testDirectUpload().catch(console.error);
