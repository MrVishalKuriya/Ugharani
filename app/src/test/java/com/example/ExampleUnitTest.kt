package com.example

import com.example.supabase.SupabaseConfig
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ExampleUnitTest {
  @Test
  fun addition_isCorrect() {
    assertEquals(4, 2 + 2)
  }

  @Test
  fun `verify supabase project configuration`() {
    assertEquals("ymquvammlskqytagawbb", SupabaseConfig.PROJECT_REF)
    assertTrue("Endpoint must target project host", SupabaseConfig.getRestUrl().contains("ymquvammlskqytagawbb.supabase.co/rest/v1"))
  }
}
