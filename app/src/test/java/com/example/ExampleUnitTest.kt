package com.example

import org.junit.Assert.assertEquals
import org.junit.Test

class ExampleUnitTest {
  @Test
  fun addition_isCorrect() {
    assertEquals(4, 2 + 2)
  }

  @Test
  fun `verify khatabook calculations`() {
    val amountPaise: Long = 20000L // 200 rupees
    val amountRupees = amountPaise / 100.0
    assertEquals(200.0, amountRupees, 0.001)
  }
}
