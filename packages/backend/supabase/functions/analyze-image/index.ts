/**
 * Analyze Image Edge Function
 *
 * Handles AI image analysis with JWT authentication.
 * Accepts base64 images and analysis preferences.
 *
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */

import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface AnalyzeImageRequest {
  images: Array<{
    data: string; // base64 encoded image
    mimeType?: string;
  }>;
  preferences: {
    goal?: string;
    feedbackStyle?: 'detailed' | 'concise' | 'bullet-points';
    focusAreas?: string[];
  };
  analysisConfigId?: string;
  provider?: 'openai' | 'gemini';
}

interface AnalyzeImageResponse {
  success: boolean;
  analysisId: string;
  status: 'processing' | 'completed' | 'failed';
  results?: any;
  error?: string;
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    // 7.1: Authenticate the request
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const token = authHeader.replace('Bearer ', '');

    // Create Supabase client with user's JWT
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabasePublishableKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseSecretKey = Deno.env.get('SUPABASE_SECRET_KEY')!;

    const supabase = createClient(supabaseUrl, supabasePublishableKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    // Admin client for storage operations
    const supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey);

    // Verify the user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid or expired token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 7.1: Parse request body - accept base64 images and preferences
    const body: AnalyzeImageRequest = await req.json();
    const { images, preferences, analysisConfigId, provider = 'openai' } = body;

    if (!images || images.length === 0) {
      return new Response(JSON.stringify({ error: 'At least one image is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Upload images to storage and get storage IDs
    const imageStorageIds: string[] = [];
    for (const image of images) {
      const imageBuffer = Uint8Array.from(atob(image.data), (c) => c.charCodeAt(0));
      const filename = `${user.id}/analysis/${crypto.randomUUID()}.${image.mimeType?.split('/')[1] || 'png'}`;

      const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
        .from('chat-attachments')
        .upload(filename, imageBuffer, {
          contentType: image.mimeType || 'image/png',
          upsert: false,
        });

      if (uploadError) {
        console.error('Storage upload error:', uploadError);
      } else {
        imageStorageIds.push(uploadData.path);
      }
    }

    // 7.2: Create image_analyses record with status "processing"
    const { data: analysisRecord, error: createError } = await supabase
      .from('image_analyses')
      .insert({
        user_id: user.id,
        status: 'processing',
        image_storage_ids: imageStorageIds,
        analysis_config_id: analysisConfigId || null,
        preferences: preferences || {},
      })
      .select('id')
      .single();

    if (createError) {
      console.error('Error creating analysis record:', createError);
      return new Response(
        JSON.stringify({ error: 'Failed to create analysis record' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Build the analysis prompt based on preferences
    let analysisPrompt = 'Analyze this image';
    if (preferences?.goal) {
      analysisPrompt += ` with the goal of: ${preferences.goal}`;
    }
    if (preferences?.focusAreas && preferences.focusAreas.length > 0) {
      analysisPrompt += `. Focus on: ${preferences.focusAreas.join(', ')}`;
    }
    if (preferences?.feedbackStyle) {
      analysisPrompt += `. Provide ${preferences.feedbackStyle} feedback`;
    }
    analysisPrompt += '.';

    try {
      let analysisResults: any;

      if (provider === 'gemini') {
        // Use Gemini for analysis
        const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
        if (!geminiApiKey) {
          throw new Error('Gemini API not configured');
        }

        const imageParts = images.map((img) => ({
          inlineData: {
            mimeType: img.mimeType || 'image/png',
            data: img.data,
          },
        }));

        const geminiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    ...imageParts,
                    { text: analysisPrompt },
                  ],
                },
              ],
            }),
          }
        );

        if (!geminiResponse.ok) {
          const errorText = await geminiResponse.text();
          throw new Error(`Gemini API error: ${errorText}`);
        }

        const geminiData = await geminiResponse.json();
        analysisResults = {
          provider: 'gemini',
          model: 'gemini-2.0-flash',
          analysis: geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '',
          raw: geminiData,
        };
      } else {
        // Use OpenAI for analysis
        const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
        if (!openaiApiKey) {
          throw new Error('OpenAI API not configured');
        }

        const imageContents = images.map((img) => ({
          type: 'image_url',
          image_url: {
            url: `data:${img.mimeType || 'image/png'};base64,${img.data}`,
          },
        }));

        const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiApiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: analysisPrompt },
                  ...imageContents,
                ],
              },
            ],
            max_tokens: 1000,
          }),
        });

        if (!openaiResponse.ok) {
          const errorData = await openaiResponse.json();
          throw new Error(errorData.error?.message || 'OpenAI API error');
        }

        const openaiData = await openaiResponse.json();
        analysisResults = {
          provider: 'openai',
          model: 'gpt-4o',
          analysis: openaiData.choices?.[0]?.message?.content || '',
          raw: openaiData,
        };
      }

      // 7.3: Update record with results and status "completed"
      const { error: updateError } = await supabase
        .from('image_analyses')
        .update({
          status: 'completed',
          results: analysisResults,
        })
        .eq('id', analysisRecord.id);

      if (updateError) {
        console.error('Error updating analysis record:', updateError);
      }

      const response: AnalyzeImageResponse = {
        success: true,
        analysisId: analysisRecord.id,
        status: 'completed',
        results: analysisResults,
      };

      return new Response(JSON.stringify(response), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } catch (analysisError) {
      // 7.4: Update record with status "failed" and error message
      const errorMessage = analysisError instanceof Error ? analysisError.message : 'Unknown error';
      
      await supabase
        .from('image_analyses')
        .update({
          status: 'failed',
          error_message: errorMessage,
        })
        .eq('id', analysisRecord.id);

      const response: AnalyzeImageResponse = {
        success: false,
        analysisId: analysisRecord.id,
        status: 'failed',
        error: errorMessage,
      };

      return new Response(JSON.stringify(response), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  } catch (error) {
    console.error('Analyze image error:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Internal server error',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
